import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useApplications } from '@/context/applications-context';
import { STATUSES, STATUS_COLORS } from '@/constants/status';
import { applicationSchema, ApplicationFormValues } from '@/schemas/application-schema';
import { JobApplication } from '@/types/application';

function todayString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export default function ApplicationFormScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const {
    applications,
    storageError,
    addApplication,
    updateApplication,
    removeApplication,
  } = useApplications();
  const existing = isNew ? undefined : applications.find((item) => item.id === id);

  const defaultValues: ApplicationFormValues = existing ?? {
    company: '',
    jobTitle: '',
    location: '',
    dateApplied: todayString(),
    status: 'Applied',
    salaryMin: '',
    salaryMax: '',
    interviewDate: '',
    offerAmount: '',
    contactEmail: '',
    notes: '',
  };

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues,
    mode: 'onChange',
  });

  useEffect(() => {
    if (existing) reset(existing);
  }, [existing, reset]);

  const status = useWatch({ control, name: 'status' });

  const onSubmit = async (values: ApplicationFormValues) => {
    const application: JobApplication = {
      ...values,
      id: isNew ? Date.now().toString() : id,
    };
    try {
      if (isNew) await addApplication(application);
      else await updateApplication(application);
      router.back();
    } catch {
      return;
    }
  };

  const confirmDelete = () => {
    if (!existing) return;

    const deleteApplication = async () => {
      try {
        await removeApplication(existing.id);
        router.back();
      } catch {
        return;
      }
    };

    if (Platform.OS === 'web') {
      if (globalThis.confirm('Delete application?\n\nThis cannot be undone.')) {
        void deleteApplication();
      }
      return;
    }

    Alert.alert(
      'Delete application?',
      'This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void deleteApplication(),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>{isNew ? 'New application' : 'Edit application'}</Text>
        <Text style={styles.intro}>Add the details below to keep your job search organized.</Text>
        {storageError && (
          <Text accessibilityRole="alert" style={styles.storageError}>
            {storageError}
          </Text>
        )}
        <Text style={styles.sectionTitle}>ROLE DETAILS</Text>

        <Controller
          control={control}
          name="company"
          render={({ field }) => (
            <View style={styles.field}>
              <Text style={styles.label}>Company *</Text>
              <TextInput
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                placeholder="Northstar Labs"
                style={[styles.input, errors.company && styles.inputError]}
                accessibilityLabel="Company"
              />
              {errors.company && <Text style={styles.error}>{errors.company.message}</Text>}
            </View>
          )}
        />

        <Controller
          control={control}
          name="jobTitle"
          render={({ field }) => (
            <View style={styles.field}>
              <Text style={styles.label}>Job title *</Text>
              <TextInput
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                placeholder="Software Developer"
                style={[styles.input, errors.jobTitle && styles.inputError]}
                accessibilityLabel="Job title"
              />
              {errors.jobTitle && <Text style={styles.error}>{errors.jobTitle.message}</Text>}
            </View>
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field }) => (
            <View style={styles.field}>
              <Text style={styles.label}>Location *</Text>
              <TextInput
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                placeholder="Calgary or Remote"
                style={[styles.input, errors.location && styles.inputError]}
                accessibilityLabel="Location"
              />
              {errors.location && <Text style={styles.error}>{errors.location.message}</Text>}
            </View>
          )}
        />

        <Controller
          control={control}
          name="dateApplied"
          render={({ field }) => (
            <View style={styles.field}>
              <Text style={styles.label}>Date applied *</Text>
              <TextInput
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                placeholder="YYYY-MM-DD"
                style={[styles.input, errors.dateApplied && styles.inputError]}
                accessibilityLabel="Date applied"
                autoCapitalize="none"
              />
              {errors.dateApplied && <Text style={styles.error}>{errors.dateApplied.message}</Text>}
            </View>
          )}
        />

        <Text style={styles.sectionTitle}>APPLICATION STATUS</Text>
        <View style={styles.field}>
          <Text style={styles.label}>Status *</Text>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <View style={styles.statusRow}>
                {STATUSES.map((item) => {
                  const selected = field.value === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => {
                        field.onChange(item);
                        if (item !== 'Offer') setValue('offerAmount', '');
                        if (item !== 'Interview') setValue('interviewDate', '');
                      }}
                      style={[
                        styles.statusOption,
                        selected && { backgroundColor: STATUS_COLORS[item], borderColor: STATUS_COLORS[item] },
                      ]}
                    >
                      <Text style={[styles.statusText, selected && styles.statusTextSelected]}>{item}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </View>

        <Text style={styles.sectionTitle}>COMPENSATION</Text>
        <View style={styles.twoColumns}>
          <Controller
            control={control}
            name="salaryMin"
            render={({ field }) => (
              <View style={[styles.field, styles.column]}>
                <Text style={styles.label}>Salary minimum</Text>
                <TextInput
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType="number-pad"
                  placeholder="50000"
                  style={[styles.input, errors.salaryMin && styles.inputError]}
                  accessibilityLabel="Salary minimum"
                />
                {errors.salaryMin && <Text style={styles.error}>{errors.salaryMin.message}</Text>}
              </View>
            )}
          />
          <Controller
            control={control}
            name="salaryMax"
            render={({ field }) => (
              <View style={[styles.field, styles.column]}>
                <Text style={styles.label}>Salary maximum</Text>
                <TextInput
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType="number-pad"
                  placeholder="70000"
                  style={[styles.input, (errors.salaryMax || errors.salaryMin) && styles.inputError]}
                  accessibilityLabel="Salary maximum"
                />
                {errors.salaryMax && <Text style={styles.error}>{errors.salaryMax.message}</Text>}
              </View>
            )}
          />
        </View>

        {status === 'Interview' && (
          <Controller
            control={control}
            name="interviewDate"
            render={({ field }) => (
              <View style={styles.field}>
                <Text style={styles.label}>Interview date *</Text>
                <TextInput
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="YYYY-MM-DD"
                  style={[styles.input, errors.interviewDate && styles.inputError]}
                  accessibilityLabel="Interview date"
                  autoCapitalize="none"
                />
                {errors.interviewDate && <Text style={styles.error}>{errors.interviewDate.message}</Text>}
              </View>
            )}
          />
        )}

        {status === 'Offer' && (
          <Controller
            control={control}
            name="offerAmount"
            render={({ field }) => (
              <View style={styles.field}>
                <Text style={styles.label}>Offer amount *</Text>
                <TextInput
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType="number-pad"
                  placeholder="75000"
                  style={[styles.input, errors.offerAmount && styles.inputError]}
                  accessibilityLabel="Offer amount"
                />
                {errors.offerAmount && <Text style={styles.error}>{errors.offerAmount.message}</Text>}
              </View>
            )}
          />
        )}

        {status !== 'Offer' && (
          <Controller
            control={control}
            name="offerAmount"
            render={({ field }) => {
              if (field.value !== '') {
                return (
                  <View style={styles.field}>
                    <Text style={styles.error}>{errors.offerAmount?.message}</Text>
                  </View>
                );
              }
              return <View />;
            }}
          />
        )}

        <Text style={styles.sectionTitle}>CONTACT & NOTES</Text>
        <Controller
          control={control}
          name="contactEmail"
          render={({ field }) => (
            <View style={styles.field}>
              <Text style={styles.label}>Contact email</Text>
              <TextInput
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="name@example.com"
                style={[styles.input, errors.contactEmail && styles.inputError]}
                accessibilityLabel="Contact email"
              />
              {errors.contactEmail && <Text style={styles.error}>{errors.contactEmail.message}</Text>}
            </View>
          )}
        />

        <Controller
          control={control}
          name="notes"
          render={({ field }) => (
            <View style={styles.field}>
              <Text style={styles.label}>Notes</Text>
              <TextInput
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                multiline
                textAlignVertical="top"
                maxLength={501}
                placeholder="Interview details, recruiter, next steps..."
                style={[styles.input, styles.notesInput, errors.notes && styles.inputError]}
                accessibilityLabel="Notes"
              />
              {errors.notes && <Text style={styles.error}>{errors.notes.message}</Text>}
              <Text style={styles.characterCount}>{field.value.length}/500</Text>
            </View>
          )}
        />

        <Pressable
          style={[styles.saveButton, isSubmitting && styles.saveDisabled]}
          disabled={isSubmitting}
          onPress={() => void handleSubmit(onSubmit)()}
        >
          <Text style={styles.saveButtonText}>{isNew ? 'Save application' : 'Save changes'}</Text>
        </Pressable>

        {!isNew && (
          <Pressable style={styles.deleteButton} onPress={confirmDelete}>
            <Text style={styles.deleteButtonText}>Delete application</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1, backgroundColor: '#F5F7FB' },
  content: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 40 },
  heading: { color: '#19233C', fontSize: 26, fontWeight: '800' },
  intro: { color: '#748096', fontSize: 13, lineHeight: 19, marginTop: 5, marginBottom: 22 },
  storageError: { color: '#A52B31', backgroundColor: '#FFF0F0', padding: 12, borderRadius: 10, fontSize: 13, lineHeight: 18, marginBottom: 16 },
  sectionTitle: { color: '#8A95A7', fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 10, marginTop: 2 },
  field: { marginBottom: 15 },
  label: { color: '#344054', fontSize: 12, fontWeight: '700', marginBottom: 7, marginLeft: 2 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E1E6EF', borderRadius: 13, minHeight: 50, paddingHorizontal: 14, paddingVertical: 12, color: '#19233C', fontSize: 15 },
  inputError: { borderColor: '#E5484D', backgroundColor: '#FFF7F7' },
  error: { color: '#C72C35', fontSize: 12, marginTop: 5, lineHeight: 16 },
  statusRow: { flexDirection: 'row', gap: 7 },
  statusOption: { flex: 1, alignItems: 'center', borderWidth: 1, borderColor: '#E1E6EF', borderRadius: 13, backgroundColor: '#FFFFFF', paddingVertical: 12 },
  statusText: { color: '#667085', fontSize: 11, fontWeight: '700' },
  statusTextSelected: { color: '#FFFFFF' },
  twoColumns: { flexDirection: 'row', gap: 10 },
  column: { flex: 1 },
  notesInput: { height: 110, paddingTop: 13 },
  characterCount: { color: '#98A2B3', textAlign: 'right', fontSize: 11, marginTop: 4 },
  saveButton: { backgroundColor: '#2457D6', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 5, shadowColor: '#2457D6', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.18, shadowRadius: 10, elevation: 3 },
  saveDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  deleteButton: { borderWidth: 1, borderColor: '#E5484D', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  deleteButtonText: { color: '#C72C35', fontSize: 15, fontWeight: '800' },
});
