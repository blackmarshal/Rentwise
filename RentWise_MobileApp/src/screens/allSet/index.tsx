import React from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import {
  InfoRow,
  ScreenContainer,
  SectionCard,
  StateFeedbackView,
  formatINR,
} from '../../components';
import * as allSetController from './allSetController';

const AllSetScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { preferences, matchCount } = allSetController.getSetupSummary();

  return (
    <ScreenContainer surfaceBackground>
      <StateFeedbackView
        tone="success"
        icon={<MaterialCommunityIcons name="check" size={42} color={currentTheme.white} />}
        title="You're in!"
        description={`${matchCount} verified listings match your preferences in ${preferences.targetArea}`}
        primaryActionLabel="Explore listings"
        onPrimaryAction={() =>
          navigation.reset({
            index: 0,
            routes: [{ name: 'mainTabs' }],
          })
        }
        secondaryActionLabel="Complete my profile"
        onSecondaryAction={() => navigation.replace('editProfile')}
      >
        <SectionCard title="YOUR SETUP">
          <InfoRow label="Area" value={preferences.targetArea} />
          <InfoRow
            label="Budget"
            value={`${formatINR(preferences.budgetMin)} – ${formatINR(preferences.budgetMax)}`}
          />
          <InfoRow
            label="Type"
            value={preferences.roomTypes.length ? preferences.roomTypes.join(' / ') : 'Single / PG'}
          />
          <InfoRow
            label="Matches"
            value={`${matchCount} found`}
            valueColor={currentTheme.success}
            showDivider={false}
          />
        </SectionCard>
      </StateFeedbackView>
    </ScreenContainer>
  );
};

export default AllSetScreen;
