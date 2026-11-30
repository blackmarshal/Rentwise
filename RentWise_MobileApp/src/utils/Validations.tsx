export const checkMobileNumberErrorMessage = "Please enter valid mobile number"
export const checkMobileNumber = (props: any) => {
  var value = props.value
  if (props.isRequired == false && value == "") {
    return false
  } else if (value != "" && (/^[1-9]\d*$/.test(value)) && value.length >= 7 && value.length <= 11) {
    return false
  }
  return true
}

export const checkOtpErrorMessage = "Only Number Allowed"
export const checkOtp = (props: any) => {
  var value = props.value
  if (props.isRequired == false && value == "") {
    return false
  } else if (value != "" && (/^\d+$/.test(value)) && value.length == props.otpDigit) {
    return false
  }
  return true
}

export const checkForOnlyAlphabetsErrorMessage = "Please enter valid text"
export const checkForOnlyAlphabets = (props: any) => {
  // var value = props.value
  const value = props.value.trim(); 
  if (props.isRequired == false && value == "") {
    return false
  } else if (value != "" && (/^[A-Za-z\s]+$/.test(value))) {
    return false
  }
  return true
}

export const checkEmailAddressErrorMessage = "Please enter Valid Mail Id"
export const checkEmailAddress = (props: any) => {
  const EMAIL_REGEX = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,4})$/;
  var value = props.value
  if (props.isRequired == false && value == "") {
    return false
  } else if (value != "" && EMAIL_REGEX.test(value)) {
    return false
  }
  return true
}

export const checkNumberErrorMessage = "Please enter valid number"
export const checkNumber = (props: any) => {
  var value = props.value
  if (props.isRequired == false && value == "") {
    return false
  } else if (value != "" && (/^\d+$/.test(value))) {
    return false
  }
  return true
}

export const checkAlphanumericErrorMessage = "Please enter a valid input (only letters and numbers are allowed)";
export const checkAlphanumeric = (props: any) => {
  const value = props.value;
  if (!props.isRequired && value === "") {
    return false; // Not required and value is empty, so it's valid
  } else if (value !== "" && /^[a-zA-Z0-9]+$/.test(value)) {
    return false; // Valid if contains only alphabets and numbers
  }
  return true; // Invalid input
};

export const checkDoubleErrorMessage = "Please enter a valid number";
export const checkDouble = (props: any) => {
  const value = props.value;
  if (!props.isRequired && value === "") {
    return false; // Not required and value is empty, so it's valid
  } else if (value !== "" && /^-?\d+(\.\d+)?$/.test(value)) {
    return false; // Valid if it's a number with an optional decimal
  }
  return true; // Invalid input
};


export const checkAlphanumericWithSpace = (props: any) => {
  const value = props.value;
  if (!props.isRequired && value === "") {
    return false; // Not required and value is empty, so it's valid
  } else if (value !== "" && /^[a-zA-Z0-9][a-zA-Z0-9 ]*$/.test(value)) {
    return false; // Valid if contains only alphabets and numbers
  }
  return true; // Invalid input
};


export const checkPasswordErrorMessage =
  "Password must be at least 8 characters long.";

export const checkPassword = (props: any) => {
  const value = props.value;

  if (!props.isRequired && value === "") {
    return false; // Valid if not required and empty
  }

  const PASSWORD_REGEX = /^.{8,}$/;

  if (value !== "" && PASSWORD_REGEX.test(value)) {
    return false; // Valid password
  }

  return true; // Invalid password
};

export function checkDoubleAndCharacter(validation: any) {
    throw new Error('Function not implemented.')
}

export function checkDoubleAndCharacterErrorMessage(checkDoubleAndCharacterErrorMessage: any) {
    throw new Error('Function not implemented.')
}

