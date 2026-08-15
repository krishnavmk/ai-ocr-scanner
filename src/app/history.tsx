import React from 'react';
import { View, Text, Pressable, ScrollView } from '../tw';
import { useOCRStore } from '../store/useOCRStore';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { Download, FileText } from 'lucide-react-native';
import { Alert, Platform } from 'react-native';
export default function HistoryScreen() {
  const { history, clearHistory, setResult } = useOCRStore();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleExportCSV = async (item: any) => {
    if (!item?.structuredData?.entries) return;
    try {
      const allKeys = new Set<string>();
      item.structuredData.entries.forEach((entry: any) => {
        if (typeof entry === 'object' && entry !== null) {
          Object.keys(entry).forEach(k => allKeys.add(k));
        }
      });
      const columns = Array.from(allKeys);
      let csvString = columns.join(',') + '\n';
      item.structuredData.entries.forEach((entry: any) => {
        const row = columns.map(col => {
          const val = entry[col];
          if (val === undefined || val === null) return '';
          const str = String(val).replace(/"/g, '""');
          return `"${str}"`;
        });
        csvString += row.join(',') + '\n';
      });
      if (Platform.OS === 'web') {
        const blob = new Blob([csvString], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'export.csv';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const fileUri = `${FileSystem.documentDirectory}export.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csvString, { encoding: FileSystem.EncodingType.UTF8 });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: 'Export CSV' });
        } else {
          Alert.alert('Error', 'Sharing is not available on this device');
        }
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to export CSV');
    }
  };

  const handleExportPDF = async (item: any) => {
    if (!item?.structuredData?.entries) return;
    try {
      const allKeys = new Set<string>();
      item.structuredData.entries.forEach((entry: any) => {
        if (typeof entry === 'object' && entry !== null) {
          Object.keys(entry).forEach(k => allKeys.add(k));
        }
      });
      const columns = Array.from(allKeys);
      
      let html = `
        <html>
          <head>
            <style>
              body { font-family: -apple-system, sans-serif; padding: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
              th { background-color: #f8f9fa; color: #333; }
              h1 { color: #111; }
            </style>
          </head>
          <body>
            <h1>Exported Data</h1>
            <table>
              <thead>
                <tr>${columns.map(col => `<th>${col.replace(/_/g, ' ')}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${item.structuredData.entries.map((entry: any) => `
                  <tr>
                    ${columns.map(col => {
                      const val = entry[col];
                      return `<td>${val !== undefined && val !== null ? String(val) : ''}</td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `;
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
      } else {
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
        } else {
          Alert.alert('Error', 'Sharing is not available on this device');
        }
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to export PDF');
    }
  };

  return (
    <ScrollView 
      className="flex-1 bg-zinc-50 dark:bg-zinc-950"
      contentContainerStyle={{ padding: 16, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }}
    >
      <View className="max-w-6xl mx-auto w-full">
        <View className="flex-row justify-between items-center mb-8 px-2">
          <Text className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Scan History</Text>
          {history.length > 0 && (
            <Pressable onPress={clearHistory} className="bg-red-100/80 px-4 py-2 rounded-lg dark:bg-red-900/30">
              <Text className="text-red-600 dark:text-red-400 font-semibold">Clear All</Text>
            </Pressable>
          )}
        </View>

        {history.length === 0 ? (
          <View className="items-center justify-center py-20">
            <Text className="text-zinc-500 dark:text-zinc-400 text-lg">No past scans found.</Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap -mx-2">
            {history.map((item, index) => (
              <View key={item.id || index} className="w-full md:w-1/2 lg:w-1/3 px-2 mb-4">
                <View className="bg-white p-5 rounded-2xl shadow-sm border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 flex-col">
                  <Pressable 
                    className="flex-1 active:opacity-70"
                    onPress={() => {
                      setResult(item);
                      router.push('/result');
                    }}
                  >
                    <View className="mb-3">
                      <Text className="text-zinc-900 font-bold dark:text-white text-lg">
                        {item.structuredData?.entries 
                          ? `Milk Ledger (${item.structuredData.entries.length} entries)`
                          : (item.structuredData ? 'Structured Data Document' : 'Text Scan')}
                      </Text>
                      <Text className="text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed" numberOfLines={2}>
                        {item.structuredData?.header?.date ? `Date: ${item.structuredData.header.date}` : (item.rawText ? item.rawText.trim() : 'No text content')}
                      </Text>
                    </View>
                  </Pressable>
                  <View className="flex-row items-center justify-between mt-2 pt-3 border-t border-zinc-100 dark:border-zinc-800/50">
                    <Text className="text-zinc-400 dark:text-zinc-500 text-xs font-medium">
                      {item.timestamp ? new Date(item.timestamp).toLocaleString() : 'Unknown date'}
                    </Text>
                    {item.structuredData?.entries && (
                      <View className="flex-row gap-2">
                        <Pressable onPress={() => handleExportCSV(item)} className="flex-row items-center bg-green-50 dark:bg-green-900/20 px-2 py-1.5 rounded-lg border border-green-200 dark:border-green-800 active:opacity-70" hitSlop={10}>
                          <Download size={14} color="#16A34A" />
                          <Text className="text-xs font-semibold text-green-700 dark:text-green-400 ml-1">CSV</Text>
                        </Pressable>
                        <Pressable onPress={() => handleExportPDF(item)} className="flex-row items-center bg-red-50 dark:bg-red-900/20 px-2 py-1.5 rounded-lg border border-red-200 dark:border-red-800 active:opacity-70" hitSlop={10}>
                          <FileText size={14} color="#EF4444" />
                          <Text className="text-xs font-semibold text-red-700 dark:text-red-400 ml-1">PDF</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
