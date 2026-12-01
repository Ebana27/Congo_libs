import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { colors } from '../../constants/themes';

export default function SuccessModal({ visible, message, title = 'Succès', buttonText = 'OK', onClose }) {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onClose} style={{ backgroundColor: colors.surface, borderRadius: 24 }} accessibilityLabel={title}>
        <Dialog.Icon icon={({ size }) => <MaterialCommunityIcons name="check-circle-outline" size={size} color={colors.primaryDark} />} />
        <Dialog.Title style={{ textAlign: 'center', color: colors.text }}>{title}</Dialog.Title>
        <Dialog.Content><Text variant="bodyMedium" style={{ textAlign: 'center', color: colors.textSecondary }}>{message}</Text></Dialog.Content>
        <Dialog.Actions><Button mode="contained" onPress={onClose} style={{ flex: 1 }}>{buttonText}</Button></Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
