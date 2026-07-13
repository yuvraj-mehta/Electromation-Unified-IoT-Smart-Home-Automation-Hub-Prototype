const fs = require('fs');
const file = './app/(app)/new/device.tsx';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(
  "import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, TextInput, KeyboardAvoidingView } from 'react-native';",
  "import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, TextInput, KeyboardAvoidingView, Platform } from 'react-native';"
);
fs.writeFileSync(file, content);
