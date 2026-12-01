import React, { useState } from 'react';
import {
  Modal,
  View,
  Image,
  TouchableOpacity,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  type ImageSourcePropType,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ImageLightboxProps {
  visible: boolean;
  source: ImageSourcePropType;
  title: string;
  onClose: () => void;
}

const { width } = Dimensions.get('window');

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  visible,
  source,
  title,
  onClose,
}) => {
  const [zoom, setZoom] = useState(1);

  const cycleZoom = () => {
    setZoom((z) => (z === 1 ? 1.8 : z === 1.8 ? 2.5 : 1));
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.topBar}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.iconBtn} onPress={cycleZoom}>
              <Ionicons
                name={zoom > 1 ? 'contract-outline' : 'expand-outline'}
                size={20}
                color="#FFF"
              />
              <Text style={styles.zoomText}>{zoom}x</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => {
                setZoom(1);
                onClose();
              }}
            >
              <Ionicons name="close" size={22} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          maximumZoomScale={3}
          minimumZoomScale={1}
          horizontal={zoom > 1}
          centerContent
        >
          <TouchableOpacity activeOpacity={0.95} onPress={cycleZoom}>
            <Image
              source={source}
              style={{
                width: width * 0.92 * zoom,
                height: width * 0.92 * zoom,
                borderRadius: 16,
                backgroundColor: '#F8FAFC',
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </ScrollView>

        <Text style={styles.hint}>Tap image to zoom in / out ({zoom}x)</Text>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.95)',
    justifyContent: 'space-between',
    paddingVertical: 44,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  zoomText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  hint: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
  },
});
