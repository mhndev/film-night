import {useEffect, useRef, useState} from 'react';
import {BackHandler, StyleSheet, View, useWindowDimensions} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {FilmNightView} from './modules/film-night';

// The screens are drawn for 16:9. Fit that shape inside the display and let playback fill it.
export default function App() {
  const page = useRef(null);
  const [watching, setWatching] = useState(false);
  const {width, height} = useWindowDimensions();
  const wide = Math.min(width, (height * 16) / 9);
  const size = watching ? {width, height} : {width: wide, height: Math.min(height, (width * 9) / 16)};

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      page.current?.back();
      return true;
    });
    return () => back.remove();
  }, []);

  return (
    <View style={styles.room}>
      <StatusBar hidden />
      <FilmNightView ref={page} style={size} onWatching={e => setWatching(e.nativeEvent.value)} />
    </View>
  );
}

const styles = StyleSheet.create({
  room: {flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0c0c0f'},
});
