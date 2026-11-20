import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Keyboard, TouchableWithoutFeedback,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import { colors, gradients, radius, shadows, spacing, typography } from '@/constants/theme';
import { useAuthStore } from '@/store/auth.store';

type FieldProps = {
  icon: keyof typeof Ionicons.glyphMap;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  secure?: boolean;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'words';
};

function Field({ icon, placeholder, value, onChangeText, secure, keyboardType, autoCapitalize }: FieldProps) {
  return (
    <View style={styles.inputWrap}>
      <Ionicons name={icon} size={20} color={colors.textMuted} />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        secureTextEntry={secure}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize ?? 'none'}
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

export default function Register() {
  const router = useRouter();
  const register = useAuthStore((state) => state.register);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [dobError, setDobError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [globalError, setGlobalError] = useState('');

  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [termsType, setTermsType] = useState<'cgu' | 'privacy'>('cgu');

  const strength = Math.min(
    4,
    (password.length >= 8 ? 1 : 0) +
      (/[A-Z]/.test(password) ? 1 : 0) +
      (/[0-9]/.test(password) ? 1 : 0) +
      (/[^A-Za-z0-9]/.test(password) ? 1 : 0)
  );

  const onSubmit = async () => {
    let isValid = true;
    setNameError(''); setEmailError(''); setDobError(''); setPasswordError(''); setConfirmError(''); setGlobalError('');

    if (!name.trim()) { 
      setNameError('Le nom complet est requis.'); 
      isValid = false; 
    }

    if (!email.trim()) {
      setEmailError("L'adresse email est requise."); 
      isValid = false;
    } else if (/\s/.test(email)) {
      setEmailError("L'adresse email ne doit pas contenir d'espaces."); 
      isValid = false;
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      setEmailError("Format d'email invalide (ex: nom@domaine.com)."); 
      isValid = false;
    }

    if (!dateOfBirth.trim()) {
      setDobError('La date de naissance est requise.'); 
      isValid = false;
    } else if (!/^\d{2}-\d{2}-\d{4}$/.test(dateOfBirth)) {
      setDobError('Format invalide. Utilisez JJ-MM-AAAA (ex: 05-10-2004).'); 
      isValid = false;
    } else {
      const [day, month, year] = dateOfBirth.split('-');
      const parsedDob = new Date(`${year}-${month}-${day}`);
      if (Number.isNaN(parsedDob.getTime()) || parsedDob >= new Date()) {
        setDobError('Date invalide ou dans le futur.'); 
        isValid = false;
      }
    }

    if (password.length < 8) {
      setPasswordError('Le mot de passe doit faire au moins 8 caractères.'); 
      isValid = false;
    } else if (!/[A-Z]/.test(password)) {
      setPasswordError('Ajoutez au moins une majuscule.'); 
      isValid = false;
    } else if (!/[0-9]/.test(password)) {
      setPasswordError('Ajoutez au moins un chiffre.'); 
      isValid = false;
    }

    if (password !== confirm) {
      setConfirmError('Les mots de passe ne correspondent pas.'); 
      isValid = false;
    }

    if (!accepted) {
      setGlobalError("Veuillez accepter les conditions d'utilisation."); 
      isValid = false;
    }

    if (!isValid) return;

    setLoading(true);
    
    const [day, month, year] = dateOfBirth.split('-');
    const formattedDate = `${year}-${month}-${day}`;

    const result = await register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      dateOfBirth: formattedDate,
    });
    setLoading(false);

    if (result.success) {
      router.replace('/(tabs)/dashboard');
    } else {
      setGlobalError(result.message || "Impossible de créer le compte.");
    }
  };

  return (
    <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
      <LinearGradient colors={gradients.background} style={styles.flex}>
        <View style={[styles.orb, { top: -90, left: -70, width: 260, height: 260 }]} />
        <View style={[styles.orb, { bottom: 40, right: -100, width: 280, height: 280, opacity: 0.35 }]} />

        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
            <TouchableOpacity style={styles.back} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={22} color={colors.primaryDark} />
            </TouchableOpacity>

            <Text style={styles.title}>Créer votre{'\n'}compte</Text>
            <Text style={styles.subtitle}>Rejoignez MediNova en quelques secondes</Text>

            <BlurView intensity={50} tint="light" style={styles.card}>
              <Field icon="person-outline" placeholder="Nom complet" value={name} onChangeText={setName} autoCapitalize="words" />
              {!!nameError && <Text style={styles.errorText}>{nameError}</Text>}

              <Field icon="mail-outline" placeholder="Adresse email" value={email} onChangeText={setEmail} keyboardType="email-address" />
              {!!emailError && <Text style={styles.errorText}>{emailError}</Text>}

              <Field icon="calendar-outline" placeholder="Date de naissance (JJ-MM-AAAA)" value={dateOfBirth} onChangeText={setDateOfBirth} />
              {!!dobError && <Text style={styles.errorText}>{dobError}</Text>}

              <Field icon="lock-closed-outline" placeholder="Mot de passe" value={password} onChangeText={setPassword} secure />
              <View style={styles.strengthRow}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={[styles.strengthBar, { backgroundColor: i < strength ? colors.primary : 'rgba(47,74,53,0.12)' }]} />
                ))}
              </View>
              {!!passwordError && <Text style={styles.errorText}>{passwordError}</Text>}

              <Field icon="shield-checkmark-outline" placeholder="Confirmer le mot de passe" value={confirm} onChangeText={setConfirm} secure />
              {!!confirmError && <Text style={styles.errorText}>{confirmError}</Text>}

              <View style={styles.checkRow}>
                <TouchableOpacity style={styles.checkbox} onPress={() => setAccepted((a) => !a)}>
                  <View style={[styles.checkbox, accepted && styles.checkboxOn]}>
                    {accepted && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>
                </TouchableOpacity>
                <Text style={styles.checkText}>
                  J'accepte les{' '}
                  <Text style={styles.link} onPress={() => { setTermsType('cgu'); setTermsModalVisible(true); }}>
                    conditions d'utilisation
                  </Text>{' '}
                  et la{' '}
                  <Text style={styles.link} onPress={() => { setTermsType('privacy'); setTermsModalVisible(true); }}>
                    politique de confidentialité
                  </Text>
                </Text>
              </View>

              {!!globalError && <Text style={styles.globalError}>{globalError}</Text>}

              <TouchableOpacity activeOpacity={0.85} onPress={onSubmit} disabled={loading}>
                <LinearGradient colors={gradients.primary} style={[styles.button, shadows.strong]}>
                  {loading ? <ActivityIndicator color="#fff" /> : (
                    <>
                      <Text style={styles.buttonText}>Créer mon compte</Text>
                      <View style={styles.arrow}><Ionicons name="arrow-forward" size={16} color={colors.primaryDark} /></View>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </BlurView>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Déjà inscrit ? </Text>
              <Link href="/(auth)/login" style={styles.footerLink}>Se connecter</Link>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        </TouchableWithoutFeedback>
      </LinearGradient>

      <Modal visible={termsModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {termsType === 'cgu' ? "Conditions d'utilisation" : 'Politique de confidentialité'}
            </Text>
            <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={false}>
              <Text style={styles.modalText}>
                {termsType === 'cgu' 
                  ? "Bienvenue sur MediNova. En utilisant cette application, vous acceptez que les informations fournies par l'assistant IA ne remplacent en aucun cas l'avis d'un professionnel de santé. Vous êtes responsable de l'exactitude des données saisies. MediNova se réserve le droit de suspendre un compte en cas d'utilisation abusive."
                  : "Vos données personnelles et médicales sont chiffrées et stockées de manière sécurisée. Nous ne partageons jamais vos informations avec des tiers sans votre consentement. Conformément au RGPD, vous disposez d'un droit d'accès, de modification et de suppression totale de vos données directement depuis l'application."}
              </Text>
            </ScrollView>
            <TouchableOpacity style={styles.modalBtn} onPress={() => { setTermsModalVisible(false); setAccepted(true); }}>
              <LinearGradient colors={gradients.primary} style={styles.modalBtnInner}>
                <Text style={styles.modalBtnText}>J'ai lu et j'accepte</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalClose} onPress={() => setTermsModalVisible(false)}>
              <Text style={styles.modalCloseText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: spacing.lg, paddingTop: Platform.OS === 'ios' ? 20 : 40 },
  orb: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.55)' },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg, ...shadows.soft },
  title: { ...typography.display, color: colors.primaryDeeper, lineHeight: 40 },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: 8, marginBottom: spacing.lg },
  card: { borderRadius: radius.xl, padding: spacing.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.glassBorder, backgroundColor: 'rgba(255,255,255,0.45)', ...shadows.soft },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: radius.md, paddingHorizontal: spacing.md, height: 56, marginBottom: spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' },
  input: { flex: 1, fontSize: 15, color: colors.text },
  strengthRow: { flexDirection: 'row', gap: 6, marginTop: -4, marginBottom: spacing.md, paddingHorizontal: 4 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  checkRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginBottom: spacing.md },
  checkbox: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkboxOn: { backgroundColor: colors.primary },
  checkText: { flex: 1, ...typography.caption, color: colors.textMuted, lineHeight: 18 },
  link: { color: colors.primaryDark, fontWeight: '700' },
  errorText: { color: colors.danger, fontSize: 12, marginTop: -8, marginBottom: 12, marginLeft: 8, fontWeight: '600' },
  globalError: { color: colors.danger, ...typography.caption, marginBottom: spacing.sm, textAlign: 'center' },
  button: { height: 58, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: 0.3 },
  arrow: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg, marginBottom: spacing.lg },
  footerText: { color: colors.textMuted, ...typography.body },
  footerLink: { color: colors.primaryDark, fontWeight: '700', fontSize: 14 },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
  modalContent: { width: '100%', backgroundColor: colors.primaryDeeper, borderRadius: radius.xl, padding: spacing.xl, ...shadows.strong },
  modalTitle: { ...typography.title, color: '#FFFFFF', marginBottom: spacing.md },
  modalText: { ...typography.body, color: 'rgba(255,255,255,0.8)', lineHeight: 22, marginBottom: spacing.lg },
  modalBtn: { width: '100%', borderRadius: radius.pill, overflow: 'hidden', marginTop: spacing.md },
  modalBtnInner: { height: 56, alignItems: 'center', justifyContent: 'center' },
  modalBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  modalClose: { marginTop: spacing.md, padding: spacing.sm, alignItems: 'center' },
  modalCloseText: { color: 'rgba(255,255,255,0.6)', ...typography.body },
});