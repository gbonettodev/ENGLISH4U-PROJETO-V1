import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
export function Page({ children, contentStyle, scroll = true }) {
    const body = scroll ? (<ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, contentStyle]}>
      {children}
    </ScrollView>) : (<View style={[styles.content, contentStyle]}>{children}</View>);
    return (<SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
      </KeyboardAvoidingView>
    </SafeAreaView>);
}
export function Brand({ compact = false, inverse = false }) {
    return (<View style={[styles.brand, compact && styles.brandCompact]}>
      <View style={[styles.brandMark, compact && styles.brandMarkCompact, inverse && styles.brandMarkInverse]}><Text style={styles.brandMarkText}>E4</Text></View>
      <View>
        <Text style={[styles.brandName, compact && styles.brandNameCompact, inverse && styles.brandNameInverse]}>English4U</Text>
        {!compact && <Text style={[styles.brandCaption, inverse && styles.brandCaptionInverse]}>INGLÊS PARA VESTIBULARES</Text>}
      </View>
    </View>);
}
export function SectionHeading({ eyebrow, title, description, tone = 'light' }) {
    const dark = tone === 'dark';
    return (<View style={styles.heading}>
      {eyebrow ? <Text style={[styles.eyebrow, dark && styles.eyebrowDark]}>{eyebrow}</Text> : null}
      <Text style={[styles.title, dark && styles.titleDark]}>{title}</Text>
      {description ? <Text style={[styles.description, dark && styles.descriptionDark]}>{description}</Text> : null}
    </View>);
}
export function PrimaryButton({ title, onPress, loading = false, disabled = false, variant = 'primary' }) {
    const buttonStyle = variant === 'primary' ? styles.buttonPrimary : variant === 'danger' ? styles.buttonDanger : styles.buttonSecondary;
    return (<Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled || loading} onPress={onPress} style={({ pressed }) => [styles.button, buttonStyle, (pressed || disabled || loading) && styles.buttonPressed]}>
      {loading ? <ActivityIndicator color={variant === 'secondary' ? colors.ink : '#FFFFFF'}/> : <Text style={[styles.buttonText, variant === 'secondary' && styles.secondaryButtonText]}>{title}</Text>}
    </Pressable>);
}
export function Field({ label, error, style, tone = 'light', ...props }) {
    const dark = tone === 'dark';
    return (<View style={styles.fieldWrap}>
      <Text style={[styles.label, dark && styles.labelDark]}>{label}</Text>
      <TextInput placeholderTextColor={colors.mutedLight} selectionColor={colors.blue} autoCapitalize={props.keyboardType === 'email-address' ? 'none' : props.autoCapitalize ?? 'sentences'} style={[styles.input, dark && styles.inputDark, style, error && styles.inputError]} {...props}/>
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>);
}
export function Notice({ children, tone = 'error' }) {
    const toneStyle = tone === 'success' ? styles.noticeSuccess : tone === 'info' ? styles.noticeInfo : styles.noticeError;
    return <View style={[styles.notice, toneStyle]}><Text style={styles.noticeText}>{children}</Text></View>;
}
export function Chip({ label, selected, onPress, tone = 'light' }) {
    const dark = tone === 'dark';
    return (<Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }} style={({ pressed }) => [styles.chip, dark && styles.chipDark, selected && styles.chipSelected, dark && selected && styles.chipDarkSelected, pressed && styles.buttonPressed]}>
      <Text style={[styles.chipText, dark && styles.chipTextDark, selected && styles.chipTextSelected, dark && selected && styles.chipDarkSelectedText]}>{label}</Text>
    </Pressable>);
}
export function LoadingState({ label = 'Carregando…' }) {
    return (<View style={styles.state}>
      <View style={styles.loadingCard}>
        <View style={styles.loadingHeader}>
          <View style={styles.loadingMark}><Text style={styles.loadingMarkText}>E4</Text></View>
          <View style={styles.loadingCopy}>
            <Text style={styles.loadingTitle}>English4U</Text>
            <Text style={styles.loadingSubtitle}>Seu próximo acerto começa aqui.</Text>
          </View>
        </View>
        <View style={styles.loadingStatus}>
          <ActivityIndicator color={colors.blue} size="small"/>
          <Text style={styles.stateText}>{label}</Text>
        </View>
      </View>
    </View>);
}
export function Card({ children, style }) {
    return <View style={[styles.card, style]}>{children}</View>;
}
export function DifficultyBadge({ difficulty }) {
    const normalized = difficulty.trim().toLocaleLowerCase('pt-BR');
    const color = normalized === 'fácil' ? '#10B981' : normalized === 'médio' ? '#F59E0B' : colors.red;
    return <Text style={[styles.difficultyBadge, { color }]}>{difficulty}</Text>;
}
export function TextLink({ title, onPress }) {
    return <Pressable onPress={onPress} hitSlop={8}><Text style={styles.link}>{title}</Text></Pressable>;
}
const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    content: { flexGrow: 1, padding: 20, paddingBottom: 36, gap: 16 },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
    brandCompact: { marginBottom: 0, gap: 9, alignItems: 'center' },
    brandMark: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
    brandMarkCompact: { width: 36, height: 36, borderRadius: 12 },
    brandMarkInverse: { backgroundColor: colors.red },
    brandMarkText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13, letterSpacing: 0.4 },
    brandName: { color: colors.ink, fontSize: 21, fontWeight: '900', letterSpacing: -0.6 },
    brandNameCompact: { fontSize: 17, letterSpacing: -0.3, lineHeight: 21 },
    brandNameInverse: { color: '#FFFFFF' },
    brandCaption: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginTop: 2 },
    brandCaptionInverse: { color: '#CBD5E1' },
    heading: { gap: 6, marginBottom: 4 },
    eyebrow: { color: colors.blue, fontWeight: '800', fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase' },
    eyebrowDark: { color: '#A5B4FC' },
    title: { color: colors.ink, fontSize: 28, lineHeight: 34, fontWeight: '900', letterSpacing: -0.7 },
    titleDark: { color: '#FFFFFF' },
    description: { color: colors.muted, fontSize: 15, lineHeight: 22 },
    descriptionDark: { color: '#CBD5E1' },
    fieldWrap: { gap: 7, marginBottom: 5 },
    label: { color: colors.ink, fontSize: 13, fontWeight: '700' },
    labelDark: { color: '#E2E8F0' },
    input: { minHeight: 52, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: colors.ink },
    inputDark: { borderColor: colors.borderDark, backgroundColor: colors.input, color: '#FFFFFF' },
    inputError: { borderColor: colors.red },
    fieldError: { fontSize: 12, color: colors.red },
    button: { minHeight: 52, paddingHorizontal: 18, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    buttonPrimary: { backgroundColor: colors.blue },
    buttonSecondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    buttonDanger: { backgroundColor: colors.red },
    buttonPressed: { opacity: 0.78 },
    buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
    secondaryButtonText: { color: colors.ink },
    notice: { borderRadius: 12, padding: 13, borderWidth: 1 },
    noticeError: { backgroundColor: '#FFF1F0', borderColor: '#FECACA' },
    noticeSuccess: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
    noticeInfo: { backgroundColor: colors.blueSoft, borderColor: '#C7D2FE' },
    noticeText: { color: colors.ink, fontSize: 13, lineHeight: 19 },
    chip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 999 },
    chipDark: { backgroundColor: colors.input, borderColor: colors.borderDark },
    chipSelected: { backgroundColor: colors.blue, borderColor: colors.blue },
    chipDarkSelected: { backgroundColor: '#332C71', borderColor: '#8B80F9' },
    chipText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
    chipTextDark: { color: '#E2E8F0' },
    chipTextSelected: { color: '#FFFFFF' },
    chipDarkSelectedText: { color: '#E0E7FF' },
    state: { minHeight: 180, justifyContent: 'center', alignItems: 'center', padding: 20 },
    loadingCard: { width: '100%', maxWidth: 420, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 22, gap: 20, shadowColor: colors.navy, shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 3 },
    loadingHeader: { flexDirection: 'row', alignItems: 'center', gap: 13 },
    loadingMark: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
    loadingMarkText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14, letterSpacing: 0.4 },
    loadingCopy: { flex: 1, gap: 3 },
    loadingTitle: { color: colors.ink, fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
    loadingSubtitle: { color: colors.muted, fontSize: 12, lineHeight: 17 },
    loadingStatus: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 11, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 14 },
    stateText: { flex: 1, color: colors.muted, fontSize: 13, textAlign: 'left', lineHeight: 19 },
    card: { borderRadius: 18, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, padding: 16, gap: 12 },
    difficultyBadge: { alignSelf: 'flex-start', overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: colors.input, fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
    link: { color: colors.blue, fontWeight: '800', fontSize: 14, textAlign: 'center', paddingVertical: 8 },
});
