import React, { useEffect, useState } from 'react';
import { TouchableOpacity, View, Text, StyleSheet, FlatList, Dimensions } from 'react-native';
import CustomLabelText from './CustomLabelText'
const CustomRadioGroup = (props: any) => {

    // <CustomInput
    //           inputType={"radioGroup"}
    //           data={radioButtons}
    //           numColumns={3}
    //           // RadioButtonViewStyle={{margin:5}}
    //           columnEnabled={false}
    //         // RadioButtonStyle={{borderColor:"white"}}
    //         />
    const [containerWidth, setContainerWidth] = useState(Dimensions.get('window').width);
    const [selectedOption, setSelectedOption] = useState(props.selectedOption ? props.selectedOption : null)

    useEffect(() => {
        setSelectedOption(props.selectedOption ? props.selectedOption : null)
    }, [props.selectedOption])

    useEffect(() => {
        const updateWidth = () => {
            setContainerWidth(Dimensions.get('window').width);
        };

        // Subscribe to dimension changes
        const subscription = Dimensions.addEventListener('change', updateWidth);

        // Initial width setup
        setContainerWidth(Dimensions.get('window').width);

        return () => {
            // Clean up the subscription on component unmount
            if (subscription?.remove) {
                subscription.remove();
            }
        };
    }, []);

    const handleToggle = (item: any) => {
        // const newData = props.data.map((item, i) => ({
        //   ...item,
        //   selectedOption: props.multiSelect ? (i === index ? !item.selectedOption : item.selectedOption) : i === index,
        // }));
        props.selectedOption = item
        if (props.onChange) {
            props.onChange(item);
        }
        setSelectedOption(item)
    };

    const calculateNumColumns = () => {
        if (props.columnEnabled) {
            return 1;
        } else {
            const columnWidth = 100; // Adjust this value as needed
            const numColumns = Math.floor(containerWidth / columnWidth);
            return numColumns > 0 ? numColumns : 1;
        }
    };

    const numColumns = calculateNumColumns();

    const renderItem = ({ item, index }: { item: any; index: number }) => {
        const { label } = item;
        var selectedOptions = props.selectedOption || selectedOption
        const itemWidth = props.columnEnabled === false ? (containerWidth - 40) / (props.numColumns ? props.numColumns : numColumns) : null;

        return (
            <View
                style={[
                    styles.RadioButtonViewStyle,
                    { width: itemWidth },
                    ...(props.RadioButtonViewStyle ? [props.RadioButtonViewStyle] : []),
                    ...(props.RadioButtonViewStyle ? [props.RadioButtonViewStyle] : []),
                ]}>
                <TouchableOpacity
                    style={{ flexDirection: 'row' }}
                    onPress={() => handleToggle(item)}>
                    <View
                        style={[
                            styles.RadioButtonStyle,
                            ...(props.RadioButtonStyle ? [props.RadioButtonStyle] : []),
                            ...(props.RadioButtonStyle ? [props.RadioButtonStyle] : []),
                        ]}>
                        {selectedOptions == item ? (
                            <View
                                style={{
                                    height: 6,
                                    width: 6,
                                    backgroundColor: props.RadioButtonColor
                                        ? props.RadioButtonColor
                                        : '#002147',
                                    borderRadius: 50,
                                }}
                            />
                        ) : null}
                    </View>
                    <Text
                        style={[
                            styles.RadioButtonLableStyle,
                            ...(props.RadioButtonLableStyle
                                ? [props.RadioButtonLableStyle]
                                : []),
                            ...(props.RadioButtonLableStyle
                                ? [props.RadioButtonLableStyle]
                                : []),
                        ]}>
                        {label}
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };
    return (
        <View style={{ padding: 10 }}>
            <CustomLabelText props={props} />
            <FlatList
                scrollEnabled={false}
                data={props.data}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                numColumns={props.numColumns ? props.numColumns : numColumns}
                key={numColumns.toString()}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    RadioButtonStyle: {
        width: 12,
        height: 12,
        borderRadius: 50,
        borderWidth: 1,
        borderColor: '#D9D9D9',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        backgroundColor: '#D9D9D9'
    },
    RadioButtonViewStyle: {
        flexDirection: 'row',
        padding: 10,
        paddingLeft: 0,
    },
    RadioButtonLableStyle: {
        marginLeft: 5,
        color: '#505050',
        fontSize: 14,
        lineHeight: 21,
        fontWeight: '600',
    },
    RadioButtonIconStyle: {
        color: 'white',
        fontSize: 15,
    },
});

export default CustomRadioGroup;
