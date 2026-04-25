import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet } from 'react-native';

const SPLASH_DURATION = 3000;
const FADE_DURATION   = 600;

interface Props {
  onFinish: () => void;
}

export function SplashAnimation({ onFinish }: Props) {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fade = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_DURATION,
        useNativeDriver: true,
      }).start();
    }, SPLASH_DURATION - FADE_DURATION);

    const hide = setTimeout(onFinish, SPLASH_DURATION);

    return () => {
      clearTimeout(fade);
      clearTimeout(hide);
    };
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Image
        source={require('@/assets/images/anima_4.gif')}
        style={styles.gif}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  gif: {
    width: '100%',
    height: '100%',
  },
});
