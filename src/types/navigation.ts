export type RootStackParamList = {
  Login: undefined;
  CreateAccount: undefined;
  VerifyPhone: undefined;
  VerifyOTP: { phone?: string } | undefined;
  ForgotPassword: undefined;
  ServiceSectorSelection: undefined;
  HealthcareServices: { mode?: 'doctor' } | undefined;
  HomeServices: undefined;
  AutomobileServices: undefined;
  ApplianceServices: undefined;
  KYCVerification: { sector?: 'healthcare' | 'home' | 'automobile' | 'appliance' } | undefined;
  Dashboard: undefined;
  Profile: undefined;
  Bookings: { tab?: 'Active' | 'Upcoming' | 'Completed' } | undefined;
  Earnings: { focus?: 'weekly' | 'monthly'; highlight?: boolean } | undefined;
  WeeklyChart: {
    mode?: 'weekly' | 'monthly';
    // Weekly dataset
    
    weeklyData?: number[];
    weeklyLabels?: string[];
    maxYWeekly?: number;
    titleWeekly?: string;
    // Monthly dataset
    monthlyData?: number[];
    monthlyLabels?: string[];
    maxYMonthly?: number;
    titleMonthly?: string;
  } | undefined;
  Support: undefined;
  TechnicalHelp: undefined;
  JobIssues: undefined;
  PaymentIssues: undefined;
  AvailablePartners: { bookingId?: string } | undefined;
  PartnerAssigned: undefined;
  TrackPartner: undefined;
  RaiseTicket: undefined;
  TicketsList: undefined;
  AddNewService: { root?: 'home' | 'healthcare' | 'appliance' | 'automobile'; lockRoot?: boolean } | undefined;
  EmployeeDetails: undefined;
  AddNewEmployee: undefined;
  ServiceSubmitted: {
    serviceName: string;
    submittedOn: string;
  };
  CompanyInfo: undefined;
  BankDetails: undefined;
  Security: undefined;
  Notifications: undefined;
  KYCDetails: undefined;
  ContactTeam: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
