import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { Page, PrimaryButton } from '@/components/ui';
import { colors } from '@/constants/theme';
export default function NotFoundScreen() {
    return (<Page contentStyle={styles.content}>
      <Text style={styles.title}>Esta tela não existe.</Text>
      <PrimaryButton title="Voltar ao English4U" onPress={() => router.replace('/')}/>
    </Page>);
}
const styles = StyleSheet.create({
    content: { justifyContent: 'center' },
    title: { color: colors.ink, fontSize: 20, fontWeight: '900', textAlign: 'center' },
});
