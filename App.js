import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  SafeAreaView, 
  Alert,
  Button 
} from 'react-native';


import axios from 'axios'; 
import AsyncStorage from '@react-native-async-storage/async-storage'; 


const FAVORITES_KEY = '@my_favorites_ids';

export default function App() {
  
  const [users, setUsers] = useState([]); 
  const [favorites, setFavorites] = useState([]); 
  const [isLoading, setIsLoading] = useState(true); 
  
  
  const [showFavsOnly, setShowFavsOnly] = useState(false);

  
  useEffect(() => {
    loadData();
  }, []); 




  const getStoredFavorites = async () => {
    try {
      const raw = await AsyncStorage.getItem(FAVORITES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
     
      const normalized = Array.isArray(parsed)
        ? parsed
            .map((v) => Number(v))
            .filter((v) => Number.isFinite(v))
        : [];
      
      return Array.from(new Set(normalized));
    } catch (e) {
      console.error("Erreur de parsing des favoris", e);
      return [];
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('https://jsonplaceholder.typicode.com/users');
      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Erreur API", error);
      Alert.alert("Erreur", "Impossible de charger la liste d'utilisateurs");
      setUsers([]);
    }

    try {
      const favs = await getStoredFavorites();
      setFavorites(favs);
    } catch (error) {
      console.error("Erreur lors du chargement des favoris", error);
      setFavorites([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async (userId) => {
    try {
      setFavorites((prev) => {
        const exists = prev.includes(userId);
        const updated = exists ? prev.filter((id) => id !== userId) : [...prev, userId];
        AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated)).catch((e) => {
          console.error("Erreur de sauvegarde", e);
        });
        return updated;
      });
    } catch (error) {
      console.error("Erreur de sauvegarde", error);
    }
  };

  const clearAllData = async () => {
    try {
      await AsyncStorage.removeItem(FAVORITES_KEY);
      setFavorites([]);
      Alert.alert("Succès", "Données locales effacées !");
    } catch (e) {
      console.error("Erreur effacement", e);
    }
  };

  
  const displayedUsers = showFavsOnly 
    ? users.filter(user => favorites.includes(user.id)) 
    : users;

  const renderItem = ({ item }) => {
    const isFav = favorites.includes(item.id);
    return (
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>
        
        <TouchableOpacity 
          onPress={() => toggleFavorite(item.id)}
          style={[styles.favButton, isFav ? styles.favActive : styles.favInactive]}
        >
          <Text style={styles.favText}>{isFav ? "★" : "☆"}</Text> 
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Mon Répertoire API</Text>

      <View style={styles.controls}>
        <Button 
          title={showFavsOnly ? "Voir Tout" : "Voir Favoris"} 
          onPress={() => setShowFavsOnly(!showFavsOnly)} 
        />
        <View style={{ width: 10 }} /> 
        <Button 
          title="Reset" 
          color="red"
          onPress={clearAllData} 
        />
      </View>

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>Chargement des contacts...</Text>
        </View>
      ) : (
        <FlatList
          data={displayedUsers}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 20}}>Aucun utilisateur trouvé.</Text>}
        />
      )}
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 40 },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  controls: { flexDirection: 'row', justifyContent: 'center', marginBottom: 15 },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: 16 },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  name: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  email: { fontSize: 14, color: '#666', marginTop: 4 },
  favButton: { padding: 10, borderRadius: 20 },
  favActive: { backgroundColor: '#fff3cd' },
  favInactive: { backgroundColor: '#f0f0f0' },
  favText: { fontSize: 24, color: '#f1c40f' },
});