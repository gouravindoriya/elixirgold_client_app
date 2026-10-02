import { Picker } from '@react-native-picker/picker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { CityOption } from '@/services/home-api';

type CitySelectorProps = {
  cities: CityOption[];
  selectedCityId: string;
  onCityChange: (cityId: string) => void;
  loading: boolean;
  error: string | null;
};

export function CitySelector({
  cities,
  selectedCityId,
  onCityChange,
  loading,
  error,
}: CitySelectorProps) {
  const [pickerVisible, setPickerVisible] = useState(false);
  const selectedCityLabel = cities.find((city) => city._id === selectedCityId)?.cityName ?? 'Select a city';

  return (
    <View style={styles.container}>
      <ThemedText type="smallBold" style={styles.label}>
        Select City
      </ThemedText>
      <View style={styles.pickerShell}>
        {Platform.OS === 'ios' ? (
          <>
            <Pressable
              accessibilityRole="button"
              disabled={loading || cities.length === 0}
              onPress={() => setPickerVisible(true)}
              style={styles.iosPickerButton}>
              <ThemedText style={styles.iosPickerText}>
                {loading ? 'Loading cities...' : cities.length === 0 ? 'No cities' : selectedCityLabel}
              </ThemedText>
            </Pressable>
            <Modal
              animationType="slide"
              onRequestClose={() => setPickerVisible(false)}
              presentationStyle="pageSheet"
              visible={pickerVisible}>
              <View style={styles.iosModal}>
                <Pressable onPress={() => setPickerVisible(false)} style={styles.doneButton}>
                  <ThemedText style={styles.doneButtonText}>Done</ThemedText>
                </Pressable>
                <Picker
                  selectedValue={selectedCityId}
                  onValueChange={(value) => onCityChange(String(value))}
                  itemStyle={styles.pickerItem}
                  style={styles.iosModalPicker}>
                  {cities.map((city) => (
                    <Picker.Item key={city._id} label={city.cityName} value={city._id} />
                  ))}
                </Picker>
              </View>
            </Modal>
          </>
        ) : (
          <Picker
            enabled={!loading && cities.length > 0}
            selectedValue={selectedCityId}
            onValueChange={(value) => onCityChange(String(value))}
            dropdownIconColor="#c7a966"
            style={styles.picker}>
            {loading ? <Picker.Item label="Loading cities..." value="" /> : null}
            {!loading && cities.length === 0 ? <Picker.Item label="No cities" value="" /> : null}
            {cities.map((city) => (
              <Picker.Item key={city._id} label={city.cityName} value={city._id} />
            ))}
          </Picker>
        )}
      </View>
      {error ? (
        <ThemedText type="small" style={styles.errorText}>
          City Error: {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  label: {
    color: '#c7a966',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  pickerShell: {
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderColor: '#5a4a2b',
    backgroundColor: '#171717',
    overflow: 'hidden',
  },
  picker: {
    alignSelf: 'stretch',
    color: '#f5d993',
    height: 50,
    width: '100%',
  },
  pickerItem: {
    color: '#f5d993',
    fontSize: 18,
  },
  iosPickerButton: {
    alignItems: 'center',
    height: 50,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  iosPickerText: {
    color: '#f5d993',
    fontSize: 18,
  },
  iosModal: {
    backgroundColor: '#171717',
    flex: 1,
  },
  doneButton: {
    alignItems: 'flex-end',
    borderBottomColor: '#5a4a2b',
    borderBottomWidth: 1,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  doneButtonText: {
    color: '#f5d993',
    fontSize: 17,
    fontWeight: '700',
  },
  iosModalPicker: {
    color: '#f5d993',
    flex: 1,
  },
  errorText: {
    color: '#ff7b7b',
  },
});
