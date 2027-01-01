import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/theme';

/** One number with its name. The footer goes under the name, for a button that belongs to the number. */
export interface StatCard {
    value: string;
    label: string;
    footer?: ReactNode;
}

/** Draw numbers in a grid of cards, two in each row. */
export function StatCards({ cards }: { cards: StatCard[] }) {
    return (
        <View style={styles.grid}>
            {cards.map(/** Draw one number. */ (card) => (
                <View key={card.label} style={styles.card}>
                    <Text adjustsFontSizeToFit numberOfLines={1} style={styles.value}>{card.value}</Text>
                    <Text style={styles.label}>{card.label}</Text>
                    {card.footer}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12
    },
    card: {
        flexGrow: 1,
        flexBasis: '45%',
        gap: 8,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 16,
        backgroundColor: colors.surface
    },
    value: {
        color: colors.white,
        fontFamily: fonts.bold,
        fontSize: 28
    },
    label: {
        color: colors.text,
        fontFamily: fonts.regular,
        fontSize: 16,
        lineHeight: 20
    }
});
