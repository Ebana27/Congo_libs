import json
import os
from urllib.error import URLError
from unittest.mock import patch

from allauth.socialaccount.models import SocialAccount
from django.conf import settings
from django.core.mail import get_connection, send_mail
from django.test import SimpleTestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APIClient, APITestCase

from apps.users.models import User


class GoogleAuthTests(APITestCase):
    def _mock_google_payload(self, email="user@example.com"):
        return {
            "email": email,
            "verified_email": True,
            "email_verified": True,
            "given_name": "Google",
            "family_name": "User",
        }

    def test_google_login_accepts_verified_email_only_payload(self):
        existing_user = User.objects.create_user(
            username="verifieduser",
            email="verified@example.com",
            password="StrongPass123!",
        )

        with patch("apps.users.views.web.urlopen") as mock_urlopen:
            mock_urlopen.return_value.__enter__.return_value.read.return_value = json.dumps(
                {
                    "email": "verified@example.com",
                    "verified_email": True,
                    "given_name": "Google",
                    "family_name": "User",
                }
            ).encode("utf-8")

            response = self.client.post(
                reverse("google_login"),
                {"access_token": "valid-google-token"},
                format="json",
            )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(User.objects.filter(email__iexact="verified@example.com").count(), 1)
        self.assertTrue(
            SocialAccount.objects.filter(user=existing_user, provider="google", uid="verified@example.com").exists()
        )
        self.assertEqual(self.client.get(reverse("session")).status_code, status.HTTP_200_OK)

    def test_google_login_invalid_token_returns_400(self):
        with patch("apps.users.views.web.urlopen") as mock_urlopen:
            mock_urlopen.side_effect = URLError("bad token")
            response = self.client.post(
                reverse("google_login"),
                {"access_token": "invalid-token"},
                format="json",
            )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("detail", response.data)

    def test_google_login_links_existing_email_without_duplicate(self):
        existing_user = User.objects.create_user(
            username="classicuser",
            email="existing@example.com",
            password="StrongPass123!",
        )

        with patch("apps.users.views.web.urlopen") as mock_urlopen:
            mock_urlopen.return_value.__enter__.return_value.read.return_value = json.dumps(
                self._mock_google_payload("existing@example.com")
            ).encode("utf-8")

            response = self.client.post(
                reverse("google_login"),
                {"access_token": "valid-google-token"},
                format="json",
            )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(User.objects.filter(email__iexact="existing@example.com").count(), 1)
        self.assertTrue(
            SocialAccount.objects.filter(user=existing_user, provider="google", uid="existing@example.com").exists()
        )
        self.assertEqual(response.data["user"]["email"], "existing@example.com")


class BrevoSmtpEmailDeliveryTests(SimpleTestCase):
    @override_settings(
        EMAIL_BACKEND="django.core.mail.backends.smtp.EmailBackend",
        EMAIL_HOST=os.environ.get("EMAIL_HOST", "mail.congolibs.space"),
        EMAIL_PORT=int(os.environ.get("EMAIL_PORT", "587")),
        EMAIL_USE_TLS=os.environ.get("EMAIL_USE_TLS", "True").lower() == "true",
        EMAIL_HOST_USER=os.environ.get("EMAIL_HOST_USER", "hello@congolibs.space"),
        EMAIL_HOST_PASSWORD=os.environ.get("EMAIL_HOST_PASSWORD", ""),
        DEFAULT_FROM_EMAIL=os.environ.get("DEFAULT_FROM_EMAIL", "hello@congolibs.space"),
    )
    def test_send_mail_uses_brevo_smtp_backend(self):
        backend = get_connection()
        self.assertEqual(backend.host, "mail.congolibs.space")
        self.assertEqual(backend.port, 587)
        self.assertTrue(backend.use_tls)

        with patch("django.core.mail.backends.smtp.EmailBackend.send_messages", return_value=1) as mocked:
            sent = send_mail(
                "Brevo SMTP test",
                "Hello from Brevo SMTP integration test",
                settings.DEFAULT_FROM_EMAIL,
                ["recipient@example.com"],
                fail_silently=False,
            )

        self.assertEqual(sent, 1)
        mocked.assert_called_once()


class WebSessionAuthTests(APITestCase):
    def test_csrf_endpoint_sets_cookie_and_returns_token(self):
        response = self.client.get(reverse("csrf"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("csrftoken", response.cookies)
        self.assertTrue(response.data["csrfToken"])

    def test_web_login_accepts_email_and_creates_session(self):
        user = User.objects.create_user(
            username="webreader",
            email="reader@example.com",
            password="StrongPass123!",
        )

        response = self.client.post(
            reverse("login"),
            {"username": user.email, "password": "StrongPass123!"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["user"]["id"], user.id)
        session_response = self.client.get(reverse("session"))
        self.assertEqual(session_response.status_code, status.HTTP_200_OK)

    def test_web_login_requires_csrf_token(self):
        user = User.objects.create_user(
            username="csrfreader",
            email="csrfreader@example.com",
            password="StrongPass123!",
        )
        client = APIClient(enforce_csrf_checks=True)

        response = client.post(
            reverse("login"),
            {"username": user.email, "password": "StrongPass123!"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        csrf_response = client.get(reverse("csrf"))
        token = csrf_response.data["csrfToken"]
        response = client.post(
            reverse("login"),
            {"username": user.email, "password": "StrongPass123!"},
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_web_registration_accepts_username_and_email(self):
        response = self.client.post(
            "/api/v1/users/auth/registration/",
            {
                "username": "signupreader",
                "email": "signupreader@example.com",
                "password1": "StrongPass123!",
                "password2": "StrongPass123!",
            },
            format="json",
        )

        self.assertIn(response.status_code, (status.HTTP_200_OK, status.HTTP_201_CREATED))
        self.assertTrue(User.objects.filter(username="signupreader", email="signupreader@example.com").exists())


class PasswordChangeApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="passwordreader",
            email="passwordreader@example.com",
            password="OriginalPass123!",
        )
        self.client.force_authenticate(user=self.user)

    def test_authenticated_user_can_change_password(self):
        response = self.client.post(
            "/api/v1/users/auth/password/change/",
            {
                "new_password1": "UpdatedPass456!",
                "new_password2": "UpdatedPass456!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("UpdatedPass456!"))

    def test_mismatched_passwords_return_validation_error(self):
        response = self.client.post(
            "/api/v1/users/auth/password/change/",
            {
                "new_password1": "UpdatedPass456!",
                "new_password2": "DifferentPass789!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("OriginalPass123!"))

    def test_rejected_password_returns_validation_error(self):
        response = self.client.post(
            "/api/v1/users/auth/password/change/",
            {
                "new_password1": "123",
                "new_password2": "123",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("OriginalPass123!"))


class MobileAuthTests(APITestCase):
    def test_mobile_register_returns_token_and_user_profile(self):
        response = self.client.post(
            reverse("mobile_register"),
            {
                "username": "newmobileuser",
                "email": "newmobile@example.com",
                "password1": "StrongPass123!",
                "password2": "StrongPass123!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("token", response.data)
        self.assertEqual(response.data["user_id"], User.objects.get(username="newmobileuser").id)
        self.assertEqual(response.data["user"]["email"], "newmobile@example.com")

    def test_mobile_register_rejects_duplicate_username_and_email(self):
        User.objects.create_user(
            username="duplicateuser",
            email="duplicate@example.com",
            password="StrongPass123!",
        )

        response = self.client.post(
            reverse("mobile_register"),
            {
                "username": "duplicateuser",
                "email": "other@example.com",
                "password1": "StrongPass123!",
                "password2": "StrongPass123!",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        response = self.client.post(
            reverse("mobile_register"),
            {
                "username": "otheruser",
                "email": "duplicate@example.com",
                "password1": "StrongPass123!",
                "password2": "StrongPass123!",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_mobile_register_rejects_mismatched_passwords(self):
        response = self.client.post(
            reverse("mobile_register"),
            {
                "username": "anotheruser",
                "email": "another@example.com",
                "password1": "StrongPass123!",
                "password2": "DifferentPass123!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_mobile_login_returns_token_for_valid_user(self):
        user = User.objects.create_user(
            username="mobileuser",
            email="mobile@example.com",
            password="StrongPass123!",
        )

        response = self.client.post(
            reverse("mobile_login"),
            {"username": "mobileuser", "password": "StrongPass123!"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("token", response.data)
        self.assertEqual(response.data["user_id"], user.id)
        self.assertEqual(response.data["user"]["email"], "mobile@example.com")

    def test_mobile_current_user_requires_token_and_returns_401_without_it(self):
        response = self.client.get(reverse("mobile_current_user"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_mobile_logout_with_token_deletes_server_token(self):
        user = User.objects.create_user(
            username="logoutuser",
            email="logout@example.com",
            password="StrongPass123!",
        )
        token = Token.objects.create(user=user)

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        response = self.client.post(reverse("mobile_logout"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(Token.objects.filter(user=user).exists())
