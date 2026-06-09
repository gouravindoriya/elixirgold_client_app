import { Picker } from '@react-native-picker/picker';
import { StyleSheet, View } from 'react-native';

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
  return (
    <View style={styles.container}>
      <ThemedText type="smallBold" style={styles.label}>
        Select City
      </ThemedText>
      <View style={styles.pickerShell}>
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
    color: '#f5d993',
  },
  errorText: {
    color: '#ff7b7b',
  },
});
