import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApplications } from '@/context/applications-context';
import { STATUS_COLORS, Status } from '@/constants/status';

type Filter = 'All' | Status;
const FILTERS: Filter[] = ['All', 'Applied', 'Interview', 'Offer', 'Rejected'];

export default function HomeScreen() {
  const { applications, isLoaded, storageError } = useApplications();
  const [filter, setFilter] = useState<Filter>('All');

  const sorted = useMemo(
    () => [...applications].sort((a, b) => b.dateApplied.localeCompare(a.dateApplied)),
    [applications]
  );
  const visible = filter === 'All' ? sorted : sorted.filter((item) => item.status === filter);
  const counts = {
    Applied: applications.filter((item) => item.status === 'Applied').length,
    Interview: applications.filter((item) => item.status === 'Interview').length,
    Offer: applications.filter((item) => item.status === 'Offer').length,
    Rejected: applications.filter((item) => item.status === 'Rejected').length,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <View style={styles.hero}>
        <View style={styles.summaryHeader}>
          <View>
            <Text style={styles.eyebrow}>YOUR JOB SEARCH</Text>
            <Text style={styles.summaryTitle}>Application overview</Text>
          </View>
          <View style={styles.totalPill}>
            <Text style={styles.totalNumber}>{applications.length}</Text>
            <Text style={styles.totalCaption}>TOTAL</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          {(['Applied', 'Interview', 'Offer', 'Rejected'] as Status[]).map((status) => (
            <View key={status} style={styles.summaryItem}>
              <Text style={styles.summaryCount}>{counts[status]}</Text>
              <View style={[styles.summaryDot, { backgroundColor: STATUS_COLORS[status] }]} />
              <Text style={styles.summaryLabel}>{status}</Text>
            </View>
          ))}
        </View>
      </View>

      {storageError && (
        <Text accessibilityRole="alert" style={styles.storageError}>
          {storageError}
        </Text>
      )}

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Applications</Text>
        <Text style={styles.listCount}>{visible.length} {visible.length === 1 ? 'result' : 'results'}</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map((item) => {
          const count = item === 'All' ? applications.length : counts[item];
          return (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.filterButton, filter === item && styles.filterSelected]}
            >
              <Text style={[styles.filterText, filter === item && styles.filterTextSelected]}>
                {item}
              </Text>
              <Text style={[styles.filterCount, filter === item && styles.filterCountSelected]}>
                {count}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {!isLoaded ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Loading saved applications…</Text>
        </View>
      ) : visible.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>
            {applications.length === 0 ? 'No applications yet' : `No ${filter} applications`}
          </Text>
          <Text style={styles.emptyText}>
            {applications.length === 0
              ? 'Tap Add application to track your next opportunity.'
              : 'Try another filter or add a new application.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => router.push(`/application/${item.id}`)}
            >
              <View style={[styles.cardAccent, { backgroundColor: STATUS_COLORS[item.status] }]} />
              <View style={styles.cardTop}>
                <View style={styles.cardMain}>
                  <Text style={styles.company}>{item.company}</Text>
                  <Text style={styles.jobTitle}>{item.jobTitle}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: `${STATUS_COLORS[item.status]}18` }]}>
                  <View style={[styles.badgeDot, { backgroundColor: STATUS_COLORS[item.status] }]} />
                  <Text style={styles.statusText}>{item.status}</Text>
                </View>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.location}>{item.location}</Text>
                <Text style={styles.date}>Applied {item.dateApplied}</Text>
              </View>
            </Pressable>
          )}
        />
      )}

      <Pressable
        style={[styles.addButton, !isLoaded && styles.addDisabled]}
        disabled={!isLoaded}
        onPress={() => router.push('/application/new')}
      >
        <Text style={styles.addButtonText}>+  Add application</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F5F7FB' },
  hero: { marginHorizontal: 16, marginTop: 10, backgroundColor: '#192743', borderRadius: 22, padding: 18, shadowColor: '#17233B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.14, shadowRadius: 16, elevation: 5 },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: '#A8B5CB', fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginBottom: 5 },
  summaryTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  totalPill: { width: 54, height: 54, borderRadius: 17, backgroundColor: '#FFFFFF1A', alignItems: 'center', justifyContent: 'center' },
  totalNumber: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', lineHeight: 23 },
  totalCaption: { color: '#BCC7D8', fontSize: 8, letterSpacing: 1, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#FFFFFF20' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryDot: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
  summaryCount: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  summaryLabel: { color: '#C4CDDB', fontSize: 10, marginTop: 4 },
  listHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 18, marginTop: 22, marginBottom: 10 },
  listTitle: { color: '#19233C', fontSize: 19, fontWeight: '800' },
  listCount: { color: '#7B879A', fontSize: 12, fontWeight: '600' },
  storageError: { color: '#A52B31', backgroundColor: '#FFF0F0', marginHorizontal: 16, marginTop: 12, padding: 12, borderRadius: 10, fontSize: 13 },
  filterScroll: { height: 48, flexGrow: 0, flexShrink: 0 },
  filters: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6, gap: 8 },
  filterButton: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderColor: '#E1E6EF', borderRadius: 999, paddingVertical: 9, paddingHorizontal: 14, backgroundColor: '#FFFFFF' },
  filterSelected: { backgroundColor: '#2457D6', borderColor: '#2457D6' },
  filterText: { color: '#586579', fontSize: 12, fontWeight: '700' },
  filterTextSelected: { color: '#FFFFFF' },
  filterCount: { minWidth: 18, textAlign: 'center', color: '#758198', backgroundColor: '#EEF1F6', borderRadius: 9, overflow: 'hidden', paddingHorizontal: 4, fontSize: 10, fontWeight: '800' },
  filterCountSelected: { color: '#2457D6', backgroundColor: '#FFFFFF' },
  list: { paddingHorizontal: 16, paddingBottom: 110, gap: 11 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 17, padding: 15, borderWidth: 1, borderColor: '#E9EDF3', shadowColor: '#23324A', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 1, overflow: 'hidden' },
  cardAccent: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, paddingLeft: 3 },
  cardMain: { flex: 1 },
  company: { color: '#19233C', fontSize: 16, fontWeight: '800' },
  jobTitle: { color: '#566277', fontSize: 13, marginTop: 4 },
  location: { color: '#758198', fontSize: 11, fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 6 },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { color: '#344054', fontSize: 10, fontWeight: '800' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F0F2F6', marginTop: 12, paddingTop: 9, paddingLeft: 3 },
  date: { color: '#98A2B3', fontSize: 11 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, marginBottom: 75 },
  emptyTitle: { color: '#19233C', fontSize: 20, fontWeight: '800' },
  emptyText: { color: '#667085', textAlign: 'center', marginTop: 8, lineHeight: 20 },
  addButton: { position: 'absolute', left: 16, right: 16, bottom: 12, backgroundColor: '#2457D6', borderRadius: 16, alignItems: 'center', paddingVertical: 15, shadowColor: '#2457D6', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.22, shadowRadius: 12, elevation: 5 },
  addDisabled: { opacity: 0.55 },
  addButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
