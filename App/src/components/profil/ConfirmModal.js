import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { colors } from '../../constants/themes';

export default function ConfirmModal({ visible, title = 'Confirmer', message, confirmText = 'Confirmer', cancelText = 'Annuler', onClose, onConfirm }) {
  return <Portal><Dialog visible={visible} onDismiss={onClose} accessibilityLabel={title} style={{ backgroundColor: colors.surface }}><Dialog.Icon icon={({ size }) => <MaterialCommunityIcons name="alert-outline" size={size} color={colors.danger} />} /><Dialog.Title style={{ color: colors.text }}>{title}</Dialog.Title><Dialog.Content><Text variant="bodyMedium" style={{ color: colors.textSecondary }}>{message}</Text></Dialog.Content><Dialog.Actions><Button onPress={onClose} accessibilityLabel={cancelText}>{cancelText}</Button><Button textColor={colors.danger} onPress={onConfirm} accessibilityLabel={confirmText}>{confirmText}</Button></Dialog.Actions></Dialog></Portal>;
}
