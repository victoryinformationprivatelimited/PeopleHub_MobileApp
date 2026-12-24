import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SkeletonScreen } from "../components/Skeleton";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";
import {
  Rocket01Icon, ChartIncreaseIcon, ChartDecreaseIcon, ArrowDataTransferHorizontalIcon, Briefcase01Icon,
  Award01Icon, Certificate01Icon, Mortarboard01Icon, Book02Icon, Target01Icon, CheckmarkBadge01Icon,
  HourglassIcon, Logout01Icon, FavouriteIcon, SparklesIcon, Location01Icon,
} from "@hugeicons/core-free-icons";
import type { RootStackParamList } from "../navigation/types";
import type { MyJourney } from "../type/journey";
import { getMyJourney } from "../api/Journey/JourneyAPI";
import { neutral, brand } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "MyJourney">;

/** Icon and colour per event type, the same groups as the web journey (career, learning, milestones). */
const STOP_BY_TYPE: Record<string, { icon: IconSvgElement; color: string }> = {
  Joined: { icon: Rocket01Icon, color: "#2563eb" },
  Promotion: { icon: ChartIncreaseIcon, color: "#16a34a" },
  Demotion: { icon: ChartDecreaseIcon, color: "#64748b" },
  Transfer: { icon: Location01Icon, color: "#0891b2" },
  InternalMovement: { icon: ArrowDataTransferHorizontalIcon, color: "#0891b2" },
  RoleChange: { icon: Briefcase01Icon, color: "#0891b2" },
  Award: { icon: Award01Icon, color: "#d97706" },
  Certification: { icon: Certificate01Icon, color: "#7c3aed" },
  Qualification: { icon: Mortarboard01Icon, color: "#7c3aed" },
  CourseCompleted: { icon: Book02Icon, color: "#7c3aed" },
  CompetencyLevel: { icon: Target01Icon, color: "#7c3aed" },
  Confirmed: { icon: CheckmarkBadge01Icon, color: "#16a34a" },
  ProbationExtended: { icon: HourglassIcon, color: "#d97706" },
  Anniversary: { icon: FavouriteIcon, color: "#db2777" },
  Exit: { icon: Logout01Icon, color: "#64748b" },
};
const DEFAULT_STOP = { icon: SparklesIcon, color: brand.solid };

/** Whole years from a yyyy-MM-dd date to today (or to the exit date). */
const yearsSince = (from: string, to?: string | null) => {
  const [y, m, d] = from.split("-").map(Number);
  const end = to ? new Date(to) : new Date();
  let years = end.getFullYear() - y;
  if (end.getMonth() + 1 < m || (end.getMonth() + 1 === m && end.getDate() < d)) years--;
  return Math.max(years, 0);
};

export default function MyJourneyScreen({}: Props) {
  const [journey, setJourney] = useState<MyJourney | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyJourney()
      .then((result) => {
        if (result.success && result.data) setJourney(result.data);
        else setError(result.message || "Your journey could not be loaded.");
      })
      .catch(() => setError("Your journey could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonScreen />;

  if (error || !journey) {
    return (
      <View style={[styles.screen, styles.container, styles.center]}>
        <Text style={styles.title}>Couldn't load your journey</Text>
        <Text style={styles.description}>{error}</Text>
      </View>
    );
  }

  const milestones = journey.milestones;
  const years = journey.hireDate ? yearsSince(journey.hireDate, journey.exitDate) : null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.progressCard}>
        <View style={styles.progressHeaderRow}>
          <Text style={styles.progressLabel}>
            {years === null ? "Your journey" : years === 0 ? "Less than a year with us" : `${years} year${years === 1 ? "" : "s"} with us`}
          </Text>
          <Text style={styles.progressCount}>{milestones.length} milestones</Text>
        </View>
        {journey.isOnProbation ? (
          <View style={styles.badge}>
            <HugeiconsIcon icon={HourglassIcon} size={13} color="#b45309" strokeWidth={1.8} />
            <Text style={styles.badgeText}>On probation</Text>
          </View>
        ) : null}
      </View>

      {milestones.length === 0 ? (
        <Text style={[styles.description, styles.empty]}>Your milestones will show here as your journey grows.</Text>
      ) : null}

      <View style={styles.timeline}>
        {milestones.map((milestone, i) => {
          const stop = STOP_BY_TYPE[milestone.eventType] ?? DEFAULT_STOP;
          const isLast = i === milestones.length - 1;
          return (
            <View key={milestone.milestoneId} style={styles.row}>
              <View style={styles.railColumn}>
                <View style={[styles.node, { backgroundColor: stop.color }]}>
                  <HugeiconsIcon icon={stop.icon} size={18} color="#fff" strokeWidth={1.8} />
                </View>
                {!isLast ? <View style={styles.connector} /> : null}
              </View>
              <View style={styles.cardWrap}>
                <View style={styles.card}>
                  <Text style={[styles.category, { color: stop.color }]}>{milestone.category.toUpperCase()}</Text>
                  <Text style={styles.title}>{milestone.title}</Text>
                  {milestone.description ? <Text style={styles.description}>{milestone.description}</Text> : null}
                  <Text style={styles.date}>{milestone.date}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const NODE_SIZE = 40;

const styles = StyleSheet.create({
  screen: { backgroundColor: neutral.background },
  container: { padding: 16, paddingBottom: 32 },
  progressCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: neutral.border,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 1,
  },
  progressHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  progressLabel: { fontSize: 13.5, fontWeight: "600", color: neutral.text },
  progressCount: { fontSize: 12.5, color: neutral.textMuted },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  empty: { textAlign: "center", marginTop: 24 },
  badge: {
    flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start",
    backgroundColor: "#fef3c7", borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3,
  },
  badgeText: { fontSize: 11.5, fontWeight: "600", color: "#b45309" },
  timeline: { marginTop: 20 },
  row: { flexDirection: "row" },
  railColumn: { width: NODE_SIZE, alignItems: "center" },
  node: {
    width: NODE_SIZE, height: NODE_SIZE, borderRadius: NODE_SIZE / 2,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 2,
  },
  connector: { width: 2, flex: 1, minHeight: 28, backgroundColor: neutral.border, marginVertical: 2 },
  cardWrap: { flex: 1, paddingLeft: 12, paddingBottom: 20 },
  card: {
    backgroundColor: "#fff", borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: neutral.border,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 1,
  },
  category: { fontSize: 11, fontWeight: "700", letterSpacing: 0.4 },
  title: { fontSize: 14.5, fontWeight: "700", color: neutral.text, marginTop: 4 },
  description: { fontSize: 12.5, color: neutral.textMuted, marginTop: 4 },
  date: { fontSize: 11.5, color: neutral.textFaint, marginTop: 8 },
});
