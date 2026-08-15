import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "../tw";
import { Image } from "../tw/image";
import { useOCRStore } from "../store/useOCRStore";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as Print from "expo-print";
import { Copy, AlertCircle, CheckCircle2, RotateCcw, XCircle, Download, FileText } from "lucide-react-native";
import { ActivityIndicator, Modal, Alert, Platform } from "react-native";

export default function ResultScreen() {
  const { imageUri, isProcessing, result, error, reset } = useOCRStore();
  const [isImageModalVisible, setImageModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'structured' | 'json' | 'text'>('structured');
  const router = useRouter();

  const handleExportCSV = async () => {
    if (!result?.structuredData?.entries) return;
    try {
      const allKeys = new Set<string>();
      result.structuredData.entries.forEach((entry: any) => {
        if (typeof entry === 'object' && entry !== null) {
          Object.keys(entry).forEach(k => allKeys.add(k));
        }
      });
      const columns = Array.from(allKeys);
      let csvString = columns.join(',') + '\n';
      result.structuredData.entries.forEach((entry: any) => {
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

  const handleExportPDF = async () => {
    if (!result?.structuredData?.entries) return;
    try {
      const allKeys = new Set<string>();
      result.structuredData.entries.forEach((entry: any) => {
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
                ${result.structuredData.entries.map((entry: any) => `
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

  const handleCopy = async (text: string) => {
    await Clipboard.setStringAsync(text);
    alert("Copied to clipboard!");
  };

  const handleRetry = () => {
    reset();
    router.replace("/");
  };

  if (isProcessing) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-zinc-900">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-6 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
          Analyzing Image...
        </Text>
        <Text className="text-zinc-500 mt-2 text-center px-8 dark:text-zinc-400">
          Extracting text and identifying structured data using AI
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-white p-6 dark:bg-zinc-900">
        <View className="mb-4">
          <AlertCircle size={48} color="#EF4444" />
        </View>
        <Text className="text-xl font-bold text-zinc-900 mb-2 dark:text-white">Processing Failed</Text>
        <Text className="text-zinc-500 text-center mb-8 dark:text-zinc-400">{error}</Text>
        <Pressable 
          onPress={handleRetry}
          className="bg-blue-600 flex-row items-center justify-center px-6 py-3 rounded-xl w-full max-w-sm"
        >
          <RotateCcw size={20} color="#fff" />
          <Text className="text-white font-semibold ml-2">Try Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <View className="w-full max-w-6xl mx-auto p-4 md:p-8 flex-col md:flex-row gap-8 pb-24">
        
        {/* Left Column: Image & Actions */}
        <View className="md:w-1/3 flex-col gap-6">
          {imageUri && (
            <Pressable 
              onPress={() => setImageModalVisible(true)}
              className="bg-white rounded-2xl p-2 shadow-sm border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800"
            >
              <Image 
                source={{ uri: imageUri }} 
                style={{ width: '100%', aspectRatio: 3/4, objectFit: "contain", backgroundColor: '#000', borderRadius: 12 }}
              />
              <View className="absolute top-4 right-4 bg-black/60 px-3 py-1 rounded-full flex-row items-center">
                <CheckCircle2 size={14} color="#4ADE80" />
                <Text className="text-white text-xs font-semibold ml-1">Processed</Text>
              </View>
            </Pressable>
          )}

          <Pressable 
            onPress={handleRetry}
            className="bg-blue-600 active:bg-blue-700 flex-row items-center justify-center py-4 rounded-xl shadow-sm w-full"
          >
            <RotateCcw size={20} color="#fff" />
            <Text className="text-white font-semibold text-lg ml-2">Scan Another</Text>
          </Pressable>
        </View>

        {/* Right Column: Tabbed Results */}
        <View className="flex-1 md:w-2/3">
          
          {/* Tabs */}
          <View className="flex-row bg-zinc-200/50 dark:bg-zinc-800/50 p-1 rounded-xl mb-6">
            <Pressable 
              onPress={() => setActiveTab('structured')}
              className={`flex-1 py-2.5 items-center rounded-lg ${activeTab === 'structured' ? 'bg-white shadow-sm dark:bg-zinc-700' : ''}`}
            >
              <Text className={`font-semibold ${activeTab === 'structured' ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}`}>Table</Text>
            </Pressable>
            <Pressable 
              onPress={() => setActiveTab('json')}
              className={`flex-1 py-2.5 items-center rounded-lg ${activeTab === 'json' ? 'bg-white shadow-sm dark:bg-zinc-700' : ''}`}
            >
              <Text className={`font-semibold ${activeTab === 'json' ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}`}>JSON</Text>
            </Pressable>
            <Pressable 
              onPress={() => setActiveTab('text')}
              className={`flex-1 py-2.5 items-center rounded-lg ${activeTab === 'text' ? 'bg-white shadow-sm dark:bg-zinc-700' : ''}`}
            >
              <Text className={`font-semibold ${activeTab === 'text' ? 'text-zinc-900 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'}`}>Raw Text</Text>
            </Pressable>
          </View>

          {/* Tab Content */}
          <View className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden dark:bg-zinc-900 dark:border-zinc-800 flex-1 min-h-[400px]">
            <View className="bg-zinc-50 px-4 py-3 border-b border-zinc-200 flex-row justify-between items-center dark:bg-zinc-800/50 dark:border-zinc-800">
              <Text className="font-semibold text-zinc-800 dark:text-zinc-200">
                {activeTab === 'structured' ? 'Structured Data' : activeTab === 'json' ? 'Raw JSON' : 'Extracted Text'}
              </Text>
              <View className="flex-row items-center gap-3">
                {activeTab === 'structured' && result?.structuredData?.entries && (
                  <>
                    <Pressable onPress={handleExportCSV} className="p-1 flex-row items-center bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded border border-green-200 dark:border-green-800" hitSlop={10}>
                      <Download size={14} color="#16A34A" />
                      <Text className="text-xs font-semibold text-green-700 dark:text-green-400 ml-1">CSV</Text>
                    </Pressable>
                    <Pressable onPress={handleExportPDF} className="p-1 flex-row items-center bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded border border-red-200 dark:border-red-800" hitSlop={10}>
                      <FileText size={14} color="#EF4444" />
                      <Text className="text-xs font-semibold text-red-700 dark:text-red-400 ml-1">PDF</Text>
                    </Pressable>
                  </>
                )}
                <Pressable 
                  onPress={() => handleCopy(activeTab === 'text' ? (result?.rawText || "") : JSON.stringify(result?.structuredData, null, 2))} 
                  className="p-1 ml-2" hitSlop={10}
                >
                  <Copy size={18} color="#71717A" />
                </Pressable>
              </View>
            </View>

            <View className="flex-1">
              
              {activeTab === 'text' && (
                <ScrollView className="p-4">
                  <Text className="text-zinc-700 leading-relaxed dark:text-zinc-300">
                    {result?.rawText || "No text could be extracted."}
                  </Text>
                </ScrollView>
              )}

              {activeTab === 'json' && (
                <ScrollView className="p-4" horizontal>
                  <Text className="text-blue-700 font-mono text-sm dark:text-blue-400">
                    {JSON.stringify(result?.structuredData, null, 2)}
                  </Text>
                </ScrollView>
              )}

              {activeTab === 'structured' && result?.structuredData && Object.keys(result.structuredData).length > 0 && (
                <View className="flex-1">
                  {result.structuredData.entries && Array.isArray(result.structuredData.entries) && result.structuredData.entries.length > 0 ? (
                    <View className="flex-1">
                      {result.structuredData.header && typeof result.structuredData.header === 'object' && (
                        <View className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/20 flex-row flex-wrap">
                          {Object.entries(result.structuredData.header).map(([key, val]) => (
                            <View key={key} className="mr-6 mb-2">
                              <Text className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">{key.replace(/_/g, ' ')}</Text>
                              <Text className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{String(val)}</Text>
                            </View>
                          ))}
                        </View>
                      )}
                      <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                        <View className="min-w-full p-4">
                        {(() => {
                          const allKeys = new Set<string>();
                          result.structuredData.entries.forEach((entry: any) => {
                            if (typeof entry === 'object' && entry !== null) {
                              Object.keys(entry).forEach(k => allKeys.add(k));
                            }
                          });
                          const columns = Array.from(allKeys);
                          
                          return (
                            <>
                              <View className="flex-row border-b border-zinc-200 dark:border-zinc-800 pb-2 mb-2">
                                {columns.map(col => (
                                  <Text key={col} className="w-24 font-bold text-zinc-700 dark:text-zinc-300 capitalize mr-2">
                                    {col.replace(/_/g, ' ')}
                                  </Text>
                                ))}
                              </View>
                              {result.structuredData.entries.map((entry: any, index: number) => (
                                <View key={index} className="flex-row border-b border-zinc-100 dark:border-zinc-800 py-2">
                                  {columns.map(col => (
                                    <Text key={col} className="w-24 text-zinc-800 dark:text-zinc-200 mr-2" numberOfLines={1}>
                                      {entry[col] !== undefined && entry[col] !== null ? String(entry[col]) : '-'}
                                    </Text>
                                  ))}
                                </View>
                              ))}
                            </>
                          );
                        })()}
                        </View>
                      </ScrollView>
                    </View>
                  ) : (
                    <ScrollView className="p-4" horizontal>
                      <Text className="text-blue-700 font-mono text-sm dark:text-blue-400">
                        {JSON.stringify(result?.structuredData, null, 2)}
                      </Text>
                    </ScrollView>
                  )}
                </View>
              )}

              {activeTab === 'structured' && (!result?.structuredData || Object.keys(result.structuredData).length === 0) && (
                 <View className="p-8 items-center justify-center">
                   <Text className="text-zinc-500 dark:text-zinc-400">No structured data available.</Text>
                 </View>
              )}

            </View>
          </View>
        </View>

      </View>
      <Modal visible={isImageModalVisible} transparent={true} animationType="fade">
        <View className="flex-1 bg-black/95 justify-center items-center">
          <Pressable 
            onPress={() => setImageModalVisible(false)} 
            className="absolute top-12 right-6 p-2 z-10 bg-white/10 rounded-full"
          >
            <XCircle size={32} color="#fff" />
          </Pressable>
          <Image 
            source={{ uri: imageUri || "" }} 
            style={{ width: '100%', height: '80%', objectFit: "contain" }} 
          />
        </View>
      </Modal>

    </ScrollView>
  );
}
