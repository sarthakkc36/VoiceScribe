import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

interface AudioWaveformProps {
  amplitude?: number[];
  isRecording: boolean;
  barCount?: number;
  barColor?: string;
  width?: number;
  height?: number;
}

const AnimatedRect = Animated.createAnimatedComponent(Rect);

/**
 * Real-time audio waveform visualization component
 */
export function AudioWaveform({
  amplitude = [],
  isRecording,
  barCount = 25,
  barColor = '#fb923c',
  width = 300,
  height = 120,
}: AudioWaveformProps) {
  const animatedValues = useRef<Animated.Value[]>(
    Array.from({ length: barCount }, () => new Animated.Value(0.1))
  ).current;

  const barWidth = (width / barCount) * 0.6;
  const barSpacing = width / barCount;

  useEffect(() => {
    if (isRecording && amplitude.length > 0) {
      // Update animated values based on amplitude data
      amplitude.forEach((amp, index) => {
        if (index < barCount) {
          Animated.spring(animatedValues[index], {
            toValue: Math.max(0.1, amp),
            useNativeDriver: false,
            friction: 5,
            tension: 40,
          }).start();
        }
      });

      // Fill remaining bars with interpolated values
      for (let i = amplitude.length; i < barCount; i++) {
        const lastAmp = amplitude[amplitude.length - 1] || 0.1;
        const targetValue = lastAmp * (1 - (i - amplitude.length) / (barCount - amplitude.length));
        
        Animated.spring(animatedValues[i], {
          toValue: Math.max(0.1, targetValue),
          useNativeDriver: false,
          friction: 5,
          tension: 40,
        }).start();
      }
    } else if (!isRecording) {
      // Reset all bars when not recording
      animatedValues.forEach((value) => {
        Animated.timing(value, {
          toValue: 0.1,
          duration: 300,
          useNativeDriver: false,
        }).start();
      });
    }
  }, [amplitude, isRecording, barCount]);

  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        {animatedValues.map((animValue, index) => {
          const x = index * barSpacing + (barSpacing - barWidth) / 2;

          return (
            <AnimatedRect
              key={index}
              x={x}
              y={height / 2}
              width={barWidth}
              height={animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [4, height],
              })}
              transform={[
                {
                  translateY: animValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-2, -height / 2],
                  }),
                },
              ]}
              fill={barColor}
              rx={barWidth / 2}
              ry={barWidth / 2}
            />
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
