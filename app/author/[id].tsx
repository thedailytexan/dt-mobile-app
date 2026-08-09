import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useFonts } from 'expo-font';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchArticlesByAuthor, fetchAuthorById } from '../../services/articlesAPI';

const decodeHTMLEntities = (str: string) => {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#8216;/g, '\u2018')
    .replace(/&#8217;/g, '\u2019')
    .replace(/&#8220;/g, '\u201C')
    .replace(/&#8221;/g, '\u201D')
    .replace(/&#8211;/g, '\u2013')
    .replace(/&#8212;/g, '\u2014');
};

type AuthorArticle = {
  id: number;
  title: string;
  excerpt: string;
  mediaId: number;
  formattedDate: string;
};

export default function AuthorPage() {
  const { id, name, role } = useLocalSearchParams<{
    id: string;
    name: string;
    role?: string;
  }>();
  const router = useRouter();

  const [bio, setBio] = useState<string | null>(null);
  const [bioLoading, setBioLoading] = useState(true);

  const [articles, setArticles] = useState<AuthorArticle[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(true);
  const [articlesError, setArticlesError] = useState<string | null>(null);

  const [loaded] = useFonts({
    LibreBaskerville: require('../../assets/fonts/Libre-Baskerville.ttf'),
  });

  useEffect(() => {
    if (!id) return;

    const loadBio = async () => {
      setBioLoading(true);
      try {
        const authorData = await fetchAuthorById(id);
        setBio(authorData.bio || null);
      } catch (err) {
        console.error('Failed to load author bio:', err);
        setBio(null);
      } finally {
        setBioLoading(false);
      }
    };

    const loadArticles = async () => {
      setLoadingArticles(true);
      setArticlesError(null);
      try {
        const data = await fetchArticlesByAuthor(id);
        setArticles(data);
      } catch (err) {
        console.error('Failed to load author articles:', err);
        setArticlesError('Failed to load articles.');
      } finally {
        setLoadingArticles(false);
      }
    };

    loadBio();
    loadArticles();
  }, [id]);

  if (!loaded) {
    return null;
  }

  const displayRole = role || 'Senior News Reporter';
  const displayDate = articles.length > 0 ? articles[0].formattedDate : '';
  const displayBio =
    bio || (bioLoading ? '' : `${name} is a contributor to the publication. Author bio coming soon.`);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView edges={['top']} style={styles.safeArea}>
        {/* Back button */}
        <View style={styles.backRow}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Ionicons name="chevron-back" size={28} color="#1a1a1a" />
          </Pressable>
        </View>

        {/* Title row */}
        <View style={styles.titleRow}>
          <Text style={styles.titleText}>The Author</Text>
          <View style={styles.titleRule} />
        </View>

        {/* Byline row */}
        <View style={styles.bylineRow}>
          <Text style={styles.bylineText} numberOfLines={1}>
            {name}
            {displayRole ? `, ${displayRole}` : ''}
          </Text>
          {displayDate ? <Text style={styles.dateText}>{displayDate}</Text> : null}
        </View>

        {/* Bio */}
        {bioLoading ? (
          <ActivityIndicator size="small" color="#BF5700" style={{ marginBottom: 16 }} />
        ) : (
          <Text style={styles.bioText}>{displayBio}</Text>
        )}

        {/* Top Divider */}
        <View style={styles.divider} />

        {/* All Content by [name] */}
        <View style={styles.allContentRow}>
          <Text style={styles.allContentText}>All Content by {name}</Text>
        </View>

        {/* Bottom Divider */}
        <View style={styles.divider} />

        {/* Author's articles list */}
        {loadingArticles ? (
          <ActivityIndicator size="small" color="#BF5700" style={{ marginTop: 20 }} />
        ) : articlesError ? (
          <Text style={styles.articlesErrorText}>{articlesError}</Text>
        ) : articles.length === 0 ? (
          <Text style={styles.articlesErrorText}>
            No articles found for this author.
          </Text>
        ) : (
          <FlatList
            data={articles}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => router.push(`/article/${item.id}`)}
                style={styles.bylineRow}
              >
                <Text style={styles.bylineText} numberOfLines={2}>
                  {decodeHTMLEntities(item.title)}
                </Text>
                <Text style={styles.dateText}>{item.formattedDate}</Text>
              </Pressable>
            )}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  backRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  titleText: {
    fontFamily: 'LibreBaskerville',
    fontSize: 27,
    color: '#000000',
    textTransform: 'uppercase',
    marginRight: 12,
  },
  titleRule: {
    flex: 1,
    height: 2.3,
    backgroundColor: '#000000',
    marginTop: 6,
  },
  bylineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bylineText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1a1a1a',
    flex: 1,
    paddingRight: 8,
  },
  dateText: {
    fontSize: 13,
    color: '#1a1a1a',
  },
  bioText: {
    fontSize: 15,
    lineHeight: 24,
    color: '#1a1a1a',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  divider: {
    height: 1.5,
    backgroundColor: '#00000080',
    marginHorizontal: 16,
  },
  allContentRow: {
    paddingVertical: 12,
  },
  allContentText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#1a1a1a',
  },
  articlesErrorText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#888',
    marginTop: 16,
  },
});