import moment from "moment";

export function getInitials(name: any) {
    if (typeof name !== 'string') {
        return '';
    }
    return name
        .split(' ')             // Split the name into an array of words
        .map((word) => word[0])   // Map over the array to get the first letter of each word
        .join('')               // Join the letters together to form the initials
        .toUpperCase();         // Convert to uppercase (if needed)
}

export const convertDate = (date: any) => {
    const formattedDate = moment(date).format('MM-DD-YYYY');
    console.log("convertDate", formattedDate);
    return formattedDate ? formattedDate : ""
}

export const findDataByValueFromArray = (array: any, value: any) => {
    if (value && value != null) {
        for (let i = 0; i < array.length; i++) {
            const element = array[i];
            if (element.value == value || element.label === value) {
                return element
            }
        }
    }
}

export const convertDateFormatWise = (props: any) => {
    const formattedDate = moment(props?.date).format(props?.format ? props?.format : 'MM-DD-YYYY');//YYYY-MM-DD
    return formattedDate ? formattedDate : ""
}
