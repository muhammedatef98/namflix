// App entry: registers the Android widget's headless task, then boots expo-router.
import { Platform } from 'react-native';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { widgetTaskHandler } from './widgets/widgetTaskHandler';

if (Platform.OS === 'android') registerWidgetTaskHandler(widgetTaskHandler);

import 'expo-router/entry';
