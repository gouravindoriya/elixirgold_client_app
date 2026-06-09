import { useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

const keypadRows = [
	['C', '⌫', '%', '÷'],
	['7', '8', '9', '×'],
	['4', '5', '6', '-'],
	['1', '2', '3', '+'],
	['0', '.', '='],
] as const;

function evaluateExpression(expression: string): string {
	const normalized = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/%/g, '/100');

	if (!/^[0-9+\-*/().\s]+$/.test(normalized)) {
		return 'Error';
	}

	try {
		const result = Function(`"use strict"; return (${normalized});`)();
		if (typeof result !== 'number' || !Number.isFinite(result)) {
			return 'Error';
		}

		const asText = String(result);
		return asText.length > 14 ? result.toPrecision(10) : asText;
	} catch {
		return 'Error';
	}
}

export function Calculator() {
	const [display, setDisplay] = useState('0');
	const { height } = useWindowDimensions();
	const calculatorMinHeight = Math.max(420, Math.floor(height * 0.72));
	const keyMinHeight = Math.max(46, Math.floor(height * 0.065));

	const onPressKey = (key: string) => {
		if (key === 'C') {
			setDisplay('0');
			return;
		}

		if (key === '⌫') {
			setDisplay((prev) => {
				const next = prev.slice(0, -1);
				return next.length > 0 ? next : '0';
			});
			return;
		}

		if (key === '=') {
			setDisplay((prev) => evaluateExpression(prev));
			return;
		}

		setDisplay((prev) => {
			const next = prev === '0' || prev === 'Error' ? key : `${prev}${key}`;
			return next;
		});
	};

	return (
		<View style={[styles.card, { minHeight: calculatorMinHeight }]}>
			

			<View style={styles.displayContainer}>
				<ThemedText type="subtitle" style={styles.displayText} numberOfLines={1}>
					{display}
				</ThemedText>
			</View>

			<View style={styles.keypad}>
				{keypadRows.map((row, rowIndex) => (
					<View key={rowIndex} style={styles.row}>
						{row.map((key) => {
							const isOperator = /[÷×\-+%=]/.test(key);
							const isAction = key === 'C' || key === '⌫';

							return (
								<Pressable
									key={key}
									style={({ pressed }) => [
										styles.key,
										{ minHeight: keyMinHeight },
										key === '0' && styles.zeroKey,
										isOperator && styles.operatorKey,
										isAction && styles.actionKey,
										key === '=' && styles.primaryKey,
										pressed && styles.keyPressed,
									]}
									onPress={() => onPressKey(key)}>
									<ThemedText style={[styles.keyText, isOperator && styles.operatorText, key === '=' && styles.primaryKeyText]}>
										{key}
									</ThemedText>
								</Pressable>
							);
						})}
					</View>
				))}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	card: {
		borderRadius: Spacing.four,
		borderWidth: 1,
		borderColor: '#5a4a2b',
		backgroundColor: '#171717',
		padding: Spacing.three,
		gap: Spacing.two,
		alignSelf: 'stretch',
	},
	title: {
		color: '#d2b87f',
		fontSize: 12,
		lineHeight: 16,
		textTransform: 'uppercase',
		letterSpacing: 0.4,
	},
	displayContainer: {
		borderRadius: Spacing.two,
		borderWidth: 1,
		borderColor: '#3c321e',
		backgroundColor: '#0f0f0f',
		paddingVertical: Spacing.three,
		paddingHorizontal: Spacing.two,
		alignItems: 'flex-end',
		justifyContent: 'center',
		minHeight: 88,
	},
	displayText: {
		color: '#f2e2b5',
		fontSize: 28,
		lineHeight: 34,
	},
	keypad: {
		flex: 1,
		justifyContent: 'space-between',
		gap: Spacing.two,
	},
	row: {
		flexDirection: 'row',
		gap: Spacing.two,
	},
	key: {
		flex: 1,
		borderRadius: Spacing.two,
		borderWidth: 1,
		borderColor: '#3c321e',
		backgroundColor: '#101010',
		justifyContent: 'center',
		alignItems: 'center',
	},
	zeroKey: {
		flex: 2,
	},
	operatorKey: {
		borderColor: '#7a6337',
		backgroundColor: '#1d170c',
	},
	actionKey: {
		borderColor: '#5a4a2b',
		backgroundColor: '#1a1a1a',
	},
	primaryKey: {
		borderColor: '#a5864a',
		backgroundColor: '#2e2412',
	},
	keyPressed: {
		opacity: 0.75,
	},
	keyText: {
		color: '#f2e2b5',
		fontSize: 18,
		lineHeight: 24,
		fontWeight: 700,
	},
	operatorText: {
		color: '#f5d993',
	},
	primaryKeyText: {
		color: '#ffe1a3',
	},
});
