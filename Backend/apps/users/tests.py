import json
from unittest.mock import patch

from allauth.socialaccount.models import SocialAccount
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.users.models import User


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
            {"new_password1": "123", "new_password2": "123"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("OriginalPass123!"))


class GoogleAuthTests(APITestCase):
    def _mock_google_payload(self, email="user@example.com"):
        return {
            "email": email,
            "verified_email": True,
            "email_verified": True,
            "given_name": "Google",
            "family_name": "User",
        }

    def test_google_login_invalid_token_returns_400(self):
        with patch("apps.users.views.urlopen") as mock_urlopen:
            mock_urlopen.side_effect = Exception("bad token")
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

        with patch("apps.users.views.urlopen") as mock_urlopen:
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


class MobileAuthTests(APITestCase):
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
