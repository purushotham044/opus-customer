import React from 'react';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { Animated, Easing, Platform } from 'react-native';
import { RootStackParamList } from '../types/navigation';
import LoginScreen from '../screens/LoginScreen';
import ServiceSectorSelectionScreen from '../screens/ServiceSectorSelectionScreen';
import HealthcareServicesScreen from '../screens/HealthcareServicesScreen';
import HomeServicesScreen from '../screens/HomeServicesScreen';
import AutomobileServicesScreen from '../screens/AutomobileServicesScreen';
import ApplianceServicesScreen from '../screens/ApplianceServicesScreen';
import KYCVerificationScreen from '../screens/KYCVerificationScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import BookingsScreen from '../screens/BookingsScreen';
import EarningsScreen from '../screens/EarningsScreen';
import SupportScreen from '../screens/SupportScreen';
import TechnicalHelpScreen from '../screens/TechnicalHelpScreen';
import JobIssuesScreen from '../screens/JobIssuesScreen';
import PaymentIssuesScreen from '../screens/PaymentIssuesScreen';
import AvailablePartnersScreen from '../screens/AvailablePartnersScreen';
import RaiseTicketScreen from '../screens/RaiseTicketScreen';
import AddNewServiceScreen from '../screens/AddNewServiceScreen';
import ServiceSubmittedScreen from '../screens/ServiceSubmittedScreen';
import CompanyInfoScreen from '../screens/CompanyInfoScreen';
import BankDetailsScreen from '../screens/BankDetailsScreen';
import SecurityScreen from '../screens/SecurityScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import EmployeeDetailsScreen from '../screens/EmployeeDetailsScreen';
import WeeklyChartScreen from '../screens/WeeklyChartScreen';
// Import type only to satisfy TS (wrapper will require at runtime)
import PartnerAssignedScreen from '../screens/PartnerAssignedScreen';
import TrackPartnerScreen from '../screens/TrackPartnerScreen';
import KYCDetailsScreen from '../screens/KYCDetailsScreen';
import ContactTeamScreen from '../screens/ContactTeamScreen';
import TicketsListScreen from '../screens/TicketsListScreen';
import CreateAccountScreen from '../screens/CreateAccountScreen';
import VerifyPhoneScreen from '../screens/VerifyPhoneScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import VerifyOTPScreen from '../screens/VerifyOTPScreen';

const Stack = createStackNavigator<RootStackParamList>();

// Defensive wrappers to ensure a valid component is always passed
const EmployeeDetailsWrapper: React.FC = (props) => {
  const mod = require('../screens/EmployeeDetailsScreen');
  const Comp = mod.default || mod;
  const C: any = Comp;
  return <C {...props} />;
};

const AddNewEmployeeWrapper: React.FC = (props) => {
  const mod = require('../screens/AddNewEmployeeScreen');
  const Comp = mod.default || mod;
  const C: any = Comp;
  return <C {...props} />;
};

const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        detachPreviousScreen: true,
        animationEnabled: true,
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        transitionSpec: {
          open: {
            animation: 'timing',
            config: {
              duration: 250
              
              
              
              ,
              easing: Easing.linear,
            },
          },
          close: {
            animation: 'timing',
            config: {
              duration: 220,
              easing: Easing.linear,
            },
          },
        },
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}
      initialRouteName="CreateAccount"
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="CreateAccount" component={CreateAccountScreen} />
      <Stack.Screen name="VerifyPhone" component={VerifyPhoneScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
      <Stack.Screen name="ServiceSectorSelection" component={ServiceSectorSelectionScreen} />
      <Stack.Screen name="HealthcareServices" component={HealthcareServicesScreen} />
      <Stack.Screen name="HomeServices" component={HomeServicesScreen} />
      <Stack.Screen name="AutomobileServices" component={AutomobileServicesScreen} />
      <Stack.Screen name="ApplianceServices" component={ApplianceServicesScreen} />
      <Stack.Screen name="KYCVerification" component={KYCVerificationScreen} />
      <Stack.Screen name="KYCDetails" component={KYCDetailsScreen} />
      <Stack.Screen name="ContactTeam" component={ContactTeamScreen} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Bookings" component={BookingsScreen} />
      <Stack.Screen name="Earnings" component={EarningsScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="TechnicalHelp" component={TechnicalHelpScreen} />
      <Stack.Screen name="JobIssues" component={JobIssuesScreen} />
      <Stack.Screen name="PaymentIssues" component={PaymentIssuesScreen} />
      <Stack.Screen name="AvailablePartners" component={AvailablePartnersScreen} />
      <Stack.Screen name="PartnerAssigned" component={PartnerAssignedScreen} />
      <Stack.Screen name="TrackPartner" component={TrackPartnerScreen} />
      <Stack.Screen name="RaiseTicket" component={RaiseTicketScreen} />
      <Stack.Screen name="TicketsList" component={TicketsListScreen} />
      <Stack.Screen name="AddNewService" component={AddNewServiceScreen} />
      <Stack.Screen name="ServiceSubmitted" component={ServiceSubmittedScreen} />
      <Stack.Screen name="CompanyInfo" component={CompanyInfoScreen} />
      <Stack.Screen name="BankDetails" component={BankDetailsScreen} />
      <Stack.Screen name="Security" component={SecurityScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="EmployeeDetails" component={EmployeeDetailsWrapper} />
      <Stack.Screen name="WeeklyChart" component={WeeklyChartScreen} />
      <Stack.Screen name="AddNewEmployee" component={AddNewEmployeeWrapper} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
