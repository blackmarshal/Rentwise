import React from 'react';
import CustomTextInput from './CustomTextInput'
import CustomTextAreaInput from './CustomTextAreaInput'
import CustomSearchInput from './CustomSearchInput'
import CustomOTPInput from './CustomOTPInput'
import CustomRadioGroup from './CustomRadioGroup'
import CustomDropdown from './CustomDropdown'
import CustomDateInput from './CustomDateInput'
import { ReturnKeyTypeOptions, StyleProp, TextStyle, ViewStyle } from 'react-native'

// Define the types for each component's props
interface CommonProps {
  inputType: string; // Common property for all input types
}

interface TextProps extends CommonProps {
  ref?: any;
  inputType: 'Text';
  onChangeText?: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  placeholderTextColor?: string;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | "number-pad";
  secureTextEntry?: boolean;
  editable?: boolean;
  multiline?: boolean;
  autoFocus?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  value?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  textContentType?:
  | 'none'
  | 'URL'
  | 'addressCity'
  | 'addressCityAndState'
  | 'addressState'
  | 'countryName'
  | 'creditCardNumber'
  | 'creditCardExpiration'
  | 'creditCardExpirationMonth'
  | 'creditCardExpirationYear'
  | 'creditCardSecurityCode'
  | 'creditCardType'
  | 'creditCardName'
  | 'creditCardGivenName'
  | 'creditCardMiddleName'
  | 'creditCardFamilyName'
  | 'emailAddress'
  | 'familyName'
  | 'fullStreetAddress'
  | 'givenName'
  | 'jobTitle'
  | 'location'
  | 'middleName'
  | 'name'
  | 'namePrefix'
  | 'nameSuffix'
  | 'nickname'
  | 'organizationName'
  | 'postalCode'
  | 'streetAddressLine1'
  | 'streetAddressLine2'
  | 'sublocality'
  | 'telephoneNumber'
  | 'username'
  | 'password'
  | 'newPassword'
  | 'oneTimeCode'
  | 'birthdate'
  | 'birthdateDay'
  | 'birthdateMonth'
  | 'birthdateYear'
  | 'cellularEID'
  | 'cellularIMEI'
  | 'dateTime'
  | 'flightNumber'
  | 'shipmentTrackingNumber'
  | undefined;
  autoComplete?:
  | 'additional-name'
  | 'address-line1'
  | 'address-line2'
  | 'birthdate-day'
  | 'birthdate-full'
  | 'birthdate-month'
  | 'birthdate-year'
  | 'cc-csc'
  | 'cc-exp'
  | 'cc-exp-day'
  | 'cc-exp-month'
  | 'cc-exp-year'
  | 'cc-number'
  | 'cc-name'
  | 'cc-given-name'
  | 'cc-middle-name'
  | 'cc-family-name'
  | 'cc-type'
  | 'country'
  | 'current-password'
  | 'email'
  | 'family-name'
  | 'gender'
  | 'given-name'
  | 'honorific-prefix'
  | 'honorific-suffix'
  | 'name'
  | 'name-family'
  | 'name-given'
  | 'name-middle'
  | 'name-middle-initial'
  | 'name-prefix'
  | 'name-suffix'
  | 'new-password'
  | 'nickname'
  | 'one-time-code'
  | 'organization'
  | 'organization-title'
  | 'password'
  | 'password-new'
  | 'postal-address'
  | 'postal-address-country'
  | 'postal-address-extended'
  | 'postal-address-extended-postal-code'
  | 'postal-address-locality'
  | 'postal-address-region'
  | 'postal-code'
  | 'street-address'
  | 'sms-otp'
  | 'tel'
  | 'tel-country-code'
  | 'tel-national'
  | 'tel-device'
  | 'url'
  | 'username'
  | 'username-new'
  | 'off'
  | undefined;
  returnKeyType?: ReturnKeyTypeOptions;
  style?: StyleProp<TextStyle>;
  mainViewStyle?: StyleProp<ViewStyle>;
  TextInputViewStyle?: StyleProp<ViewStyle>;
  validation?: {
    value: string;
    validationType: 'StringOnly' | 'MobileNumber' | 'Email' | 'NumberOnly' | 'Alphanumeric' | 'Double' | 'AlphanumericWithSpace' | 'DecimalAnsAlphabets';
    validationMessage?: string;
    isRequired: Boolean;
  } | {};
  customLeftImage?: React.ReactNode;
  customImageClicked?: () => void;
  customImage?: React.ReactNode;
  PhoneEnabled?: boolean;
  countryCode?: { id: number; label: string; value: string; icon?: React.ReactNode }[];
  countryCodeValue?: { label: string; value: string; icon?: React.ReactNode } | {};
  countryCodeValueChange?: (item: any) => void;
  isDropdownDisable?: boolean;
  errorText?: string;
  labelText?: string;
  isValid?: Boolean;
  labelTextStyle?: StyleProp<TextStyle>
}


interface TextAreaProps extends CommonProps {
  inputType: 'Textarea';
  onChangeText?: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  placeholderTextColor?: string;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad' | 'number-pad';
  value?: string;
  autoFocus?: boolean;
  numberOfLines?: number;
  heightVal?: number;
  multiline?: boolean;
  style?: StyleProp<TextStyle>;
  mainViewStyle?: StyleProp<ViewStyle>;
  TextAreaViewStyle?: StyleProp<ViewStyle>;
  errorText?: string;
  validation?: {
    value: string;
    validationType:
    | 'StringOnly'
    | 'MobileNumber'
    | 'Email'
    | 'NumberOnly'
    | 'Alphanumeric'
    | 'Double'
    | 'AlphanumericWithSpace'
    | 'DecimalAnsAlphabets';
    validationMessage?: string;
  };
  labelText?: string;
}

interface SearchProps extends CommonProps {
  inputType: 'Search';
  onChangeText?: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  placeholderTextColor?: string;
  value?: string;
  autoFocus?: boolean;
  style?: any;
  primaryView?: any;
  viewStyle?: any;
  cancelButtonStyle?: any;
  isCancelButtonVisible?: boolean;
  isCancelButtonVisibleWithoutFocus?: boolean;
  isSearchFocusStyle?: boolean;
  isFilterIconVisible?: boolean;
  onFilterPress?: () => void;
  CancelButtonPressed?: () => void;
  // Add other props specific to CustomSearchInput
}

interface OTPProps extends CommonProps {
  inputType: 'OTPInput';
  numberOfInputs: number; // Number of OTP input fields
  value?: string;
  onChange?: (otp: string) => void; // Callback when OTP value changes
  onComplete?: (otp: string) => void; // Callback when OTP is fully entered
  validation?: {
    validationType: 'Number'; // Currently, only number validation is implemented
    validationMessage?: string;
  };
  style?: StyleProp<TextStyle>; // Style for the container
  mainViewStyle?: StyleProp<ViewStyle>; // Style for individual input fields
}

interface RadioGroupProps extends CommonProps {
  inputType: 'radioGroup';
  data: { label: string; value: any }[]; // Array of radio button options
  selectedOption?: any; // The currently selected option
  onChange?: (selectedOption: any) => void; // Callback when an option is selected
  numColumns?: number; // Number of columns for radio buttons
  columnEnabled?: boolean; // Determines if column layout is enabled
  RadioButtonViewStyle?: StyleProp<ViewStyle>; // Custom style for the radio button container
  RadioButtonStyle?: StyleProp<ViewStyle>; // Custom style for the radio button itself
  RadioButtonLableStyle?: StyleProp<TextStyle>; // Custom style for the label text
  RadioButtonColor?: string; // Color for the selected radio button indicator
}

interface DropdownProps extends CommonProps {
  inputType: 'Dropdown';
  labelText?: string; // Label for the dropdown
  labelTextStyle?: any; // Custom style for the label text
  data: { label: string; value: any }[]; // Array of dropdown options
  placeholder?: string; // Placeholder text
  placeholderStyle?: any; // Style for the placeholder text
  value?: any; // Currently selected value
  onChange?: (item: any) => void; // Callback when an item is selected
  disable?: boolean; // Disables the dropdown if true
  search?: boolean; // Enables search if true
  selectedTextProps?: any; // Props for selected text styling
  dropdownPosition?: 'auto' | 'top' | 'bottom'; // Position of the dropdown
  dropdownStyle?: StyleProp<ViewStyle>; // Custom style for the dropdown component
  mainViewStyle?: StyleProp<ViewStyle>; // Custom style for the main container
}

interface DateInputProps extends CommonProps {
  inputType: 'DatePicker';
  value?: string; // Selected date value
  onChange?: (date: string) => void; // Callback when date is selected
  labelText?: string; // Label for the date input
  labelTextStyle?: any; // Custom style for the label text
  placeholder?: string; // Placeholder text
  placeholderStyle?: any; // Style for the placeholder text
  errorText?: string; // Error message text
  disabled?: boolean; // Disables the date input if true
  mainViewStyle?: StyleProp<ViewStyle>; // Custom style for the main container
  TextInputViewStyle?: StyleProp<ViewStyle>; // Custom style for the text input container
  style?: StyleProp<TextStyle>; // Custom style for the text inside input
  dateImageLeft?: boolean; // Show calendar icon on the left
  dateImageRight?: boolean; // Show calendar icon on the right
  timeImageRight?: boolean; // Show clock icon on the right
  mode?: 'date' | 'time' | 'datetime'; // Picker mode
  maximumDate?: Date; // Maximum selectable date
  selectedDate?: (date: string) => void; // Callback when date is selected
}

type CustomInputProps =
  | TextProps
  | TextAreaProps
  | SearchProps
  | OTPProps
  | RadioGroupProps
  | DropdownProps
  | DateInputProps;

const CustomInput: React.FC<CustomInputProps> = (props) => {
  switch (props.inputType) {
    case 'Text':
      return <CustomTextInput {...props} />;
    case 'Textarea':
      return <CustomTextAreaInput {...props} />;
    case 'Search':
      return <CustomSearchInput {...props} />;
    case 'OTPInput':
      return <CustomOTPInput {...props} />;
    case 'radioGroup':
      return <CustomRadioGroup {...props} />;
    case 'Dropdown':
      return <CustomDropdown {...props} />;
    case 'DatePicker':
      return <CustomDateInput {...props} />;
    default:
      return null;
  }
};
export default CustomInput;