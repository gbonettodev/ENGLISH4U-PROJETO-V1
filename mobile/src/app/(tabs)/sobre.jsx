import { StyleSheet, Text } from 'react-native';
import { Brand, Card, Page, SectionHeading } from '@/components/ui';
import { colors } from '@/constants/theme';
export default function AboutScreen() {
    return (<Page>
      <Brand compact/>
      <SectionHeading title="Sobre o projeto"/>
      <Card style={styles.intro}>
        <Text style={styles.introText}>Pratique inglês para vestibulares com questões por tema e explicações para revisar suas respostas.</Text>
      </Card>
      <Text style={styles.footer}>Desenvolvido pelo grupo Men&apos;s Caves.</Text>
    </Page>);
}
const styles = StyleSheet.create({
    intro: { backgroundColor: colors.navy, borderColor: colors.navy, paddingVertical: 22 },
    introText: { color: '#FFFFFF', fontSize: 15, lineHeight: 23 },
    footer: { color: colors.muted, textAlign: 'center', fontSize: 12, marginTop: 5 },
});
