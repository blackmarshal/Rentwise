import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CurrentThemeProvider from '../utils/CurrentThemeProvider';
import { ThemeColors } from '../styles/colors';
import { FontFamily } from '../styles/fonts';
import { ALL_AMENITIES, INITIAL_FILTERS } from '../data/mockData';
import { DepositTerm, FilterState, FoodPolicy, MoveInReadiness, RoomType } from '../types';
import { BottomSheetModal } from './BottomSheetModal';
import { SelectableChip } from './SelectableChip';
import CustomButton from './CustomButton';
import { formatINR } from './CostBreakdownCard';

interface FilterSheetModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (next: FilterState) => void;
  resultCount?: number;
}

const BUDGET_RANGES = [
  { label: '₹4k – ₹8k', min: 4000, max: 8000 },
  { label: '₹6k – ₹12k', min: 6000, max: 12000 },
  { label: '₹8k – ₹15k', min: 8000, max: 15000 },
  { label: 'All Budgets', min: 4000, max: 18000 },
];

const FOOD_OPTIONS: FoodPolicy[] = ['Any', 'Included', 'Veg', 'Non-Veg'];
const DEPOSIT_OPTIONS: DepositTerm[] = ['Any', 'No Deposit', 'Low Deposit', 'Standard'];
const ROOM_OPTIONS: RoomType[] = ['Single', 'Double', 'Triple', 'Shared', 'PG', '1BHK'];
const READINESS_OPTIONS: MoveInReadiness[] = ['Any', 'Immediate', 'Within 7 Days', 'Within 30 Days'];

export const FilterSheetModal: React.FC<FilterSheetModalProps> = ({
  visible,
  onClose,
  filters,
  onApply,
  resultCount,
}) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [draft, setDraft] = useState<FilterState>(filters);

  useEffect(() => {
    if (visible) setDraft(filters);
  }, [filters, visible]);

  const toggleAmenity = (amenity: string) => {
    setDraft(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const toggleRoomType = (room: RoomType) => {
    setDraft(prev => ({
      ...prev,
      roomTypes: prev.roomTypes.includes(room)
        ? prev.roomTypes.filter(r => r !== room)
        : [...prev.roomTypes, room],
    }));
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Filter listings"
      subtitle="Customize budget, amenities, deposit & move-in timeline"
      footer={
        <View style={styles.footerRow}>
          <TouchableOpacity
            onPress={() => setDraft(INITIAL_FILTERS)}
            style={[
              styles.resetBtn,
              { borderColor: currentTheme.border, backgroundColor: currentTheme.background },
            ]}
          >
            <Text style={[styles.resetText, { color: currentTheme.textPrimary }]}>Reset</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <CustomButton
              title={resultCount !== undefined ? `Apply filters (${resultCount})` : 'Apply filters'}
              onPressFunction={() => {
                onApply(draft);
                onClose();
              }}
            />
          </View>
        </View>
      }
    >
      <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>
        Budget range ({formatINR(draft.budgetMin)} – {formatINR(draft.budgetMax)})
      </Text>
      <View style={styles.wrapRow}>
        {BUDGET_RANGES.map(range => {
          const active = draft.budgetMin === range.min && draft.budgetMax === range.max;
          return (
            <SelectableChip
              key={range.label}
              label={range.label}
              selected={active}
              onPress={() => setDraft(prev => ({ ...prev, budgetMin: range.min, budgetMax: range.max }))}
            />
          );
        })}
      </View>

      <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>Room type</Text>
      <View style={styles.wrapRow}>
        {ROOM_OPTIONS.map(room => (
          <SelectableChip
            key={room}
            label={room}
            selected={draft.roomTypes.includes(room)}
            onPress={() => toggleRoomType(room)}
          />
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>Amenities</Text>
      <View style={styles.wrapRow}>
        {ALL_AMENITIES.map(item => (
          <SelectableChip
            key={item}
            label={item}
            selected={draft.amenities.includes(item)}
            onPress={() => toggleAmenity(item)}
          />
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>Food preference</Text>
      <View style={styles.wrapRow}>
        {FOOD_OPTIONS.map(opt => (
          <SelectableChip
            key={opt}
            label={opt}
            selected={draft.foodPolicy === opt}
            onPress={() => setDraft(prev => ({ ...prev, foodPolicy: opt }))}
          />
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>Deposit terms</Text>
      <View style={styles.wrapRow}>
        {DEPOSIT_OPTIONS.map(opt => (
          <SelectableChip
            key={opt}
            label={opt}
            selected={draft.depositTerm === opt}
            onPress={() => setDraft(prev => ({ ...prev, depositTerm: opt }))}
          />
        ))}
      </View>

      <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>Move-in readiness</Text>
      <View style={styles.wrapRow}>
        {READINESS_OPTIONS.map(opt => (
          <SelectableChip
            key={opt}
            label={opt}
            selected={draft.moveInReadiness === opt}
            onPress={() => setDraft(prev => ({ ...prev, moveInReadiness: opt }))}
          />
        ))}
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    marginBottom: 10,
    marginTop: 14,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resetBtn: {
    height: 54,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
});
