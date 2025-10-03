import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useData, Class } from '@/contexts/DataContext';
import { FontSize, Spacing, BorderRadius } from '@/constants/Colors';
import { Plus, X, CreditCard as Edit2, Trash2, BookOpen, Clock, Calendar } from 'lucide-react-native';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';

const { width } = Dimensions.get('window');

const SUBJECTS = [
  'Arabic',
  'English',
  'Mathematics',
  'Science',
  'Social Studies',
  'Physical Education',
  'Art',
  'Islamic Studies',
  'Ethics',
] as const;

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'] as const;

const SUBJECT_COLORS = {
  'Arabic': '#ef4444',
  'English': '#3b82f6',
  'Mathematics': '#8b5cf6',
  'Science': '#10b981',
  'Social Studies': '#f59e0b',
  'Physical Education': '#06b6d4',
  'Art': '#ec4899',
  'Islamic Studies': '#14b8a6',
  'Ethics': '#f97316',
};

export default function ClassesScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { classes, addClass, updateClass, deleteClass, getClassesByDay } = useData();

  const [selectedDay, setSelectedDay] = useState<typeof DAYS[number]>('Sunday');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);

  const [formData, setFormData] = useState({
    subject: SUBJECTS[0],
    dayOfWeek: selectedDay,
    time: '',
    notes: '',
  });

  const handleAddClass = async () => {
    try {
      await addClass({
        subject: formData.subject,
        dayOfWeek: formData.dayOfWeek,
        time: formData.time || undefined,
        notes: formData.notes || undefined,
      });
      setShowAddModal(false);
      resetForm();
    } catch (error) {
      console.error('Error adding class:', error);
    }
  };

  const handleEditClass = async () => {
    if (!editingClass) return;

    try {
      await updateClass(editingClass.id, {
        subject: formData.subject,
        dayOfWeek: formData.dayOfWeek,
        time: formData.time || undefined,
        notes: formData.notes || undefined,
      });
      setShowEditModal(false);
      setEditingClass(null);
      resetForm();
    } catch (error) {
      console.error('Error updating class:', error);
    }
  };

  const handleDeleteClass = async (id: string) => {
    try {
      await deleteClass(id);
    } catch (error) {
      console.error('Error deleting class:', error);
    }
  };

  const openEditModal = (classItem: Class) => {
    setEditingClass(classItem);
    setFormData({
      subject: classItem.subject,
      dayOfWeek: classItem.dayOfWeek,
      time: classItem.time || '',
      notes: classItem.notes || '',
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      subject: SUBJECTS[0],
      dayOfWeek: selectedDay,
      time: '',
      notes: '',
    });
  };

  const openAddModal = () => {
    setFormData({
      subject: SUBJECTS[0],
      dayOfWeek: selectedDay,
      time: '',
      notes: '',
    });
    setShowAddModal(true);
  };

  const dayClasses = getClassesByDay(selectedDay);

  const getSubjectTranslation = (subject: string) => {
    const key = subject.toLowerCase().replace(/ /g, '') as keyof typeof t;
    return t(key as any) || subject;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <View style={styles.header}>
        <BlurView intensity={40} style={styles.headerBlur}>
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <Text style={styles.headerTitle}>{t('classSchedule')}</Text>
              <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
                <Plus size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.daysScroll}
        contentContainerStyle={styles.daysScrollContent}
      >
        {DAYS.map((day) => (
          <TouchableOpacity
            key={day}
            style={[
              styles.dayTab,
              selectedDay === day && styles.dayTabActive,
            ]}
            onPress={() => setSelectedDay(day)}
          >
            <Text
              style={[
                styles.dayTabText,
                selectedDay === day && styles.dayTabTextActive,
              ]}
            >
              {t(day.toLowerCase() as any)}
            </Text>
            <View style={[
              styles.dayBadge,
              selectedDay === day && styles.dayBadgeActive,
            ]}>
              <Text style={[
                styles.dayBadgeText,
                selectedDay === day && styles.dayBadgeTextActive,
              ]}>
                {getClassesByDay(day).length}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {dayClasses.length === 0 ? (
          <View style={styles.emptyState}>
            <BlurView intensity={30} style={styles.emptyBlur}>
              <View style={styles.emptyContent}>
                <Calendar size={64} color="rgba(255,255,255,0.5)" />
                <Text style={styles.emptyText}>{t('noClassesAdded')}</Text>
                <Text style={styles.emptySubtext}>
                  انقر على زر + لإضافة حصة جديدة
                </Text>
              </View>
            </BlurView>
          </View>
        ) : (
          <View style={styles.classesList}>
            {dayClasses.map((classItem) => (
              <View key={classItem.id} style={styles.classCard}>
                <LinearGradient
                  colors={[
                    SUBJECT_COLORS[classItem.subject] + 'dd',
                    SUBJECT_COLORS[classItem.subject],
                  ]}
                  style={styles.classCardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <View style={styles.classCardContent}>
                    <View style={styles.classCardHeader}>
                      <View style={styles.classCardIcon}>
                        <BookOpen size={28} color="#FFFFFF" />
                      </View>
                      <View style={styles.classCardInfo}>
                        <Text style={styles.classCardSubject}>
                          {getSubjectTranslation(classItem.subject)}
                        </Text>
                        {classItem.time && (
                          <View style={styles.classCardTime}>
                            <Clock size={14} color="rgba(255,255,255,0.8)" />
                            <Text style={styles.classCardTimeText}>
                              {classItem.time}
                            </Text>
                          </View>
                        )}
                      </View>
                      <View style={styles.classCardActions}>
                        <TouchableOpacity
                          style={styles.classCardActionButton}
                          onPress={() => openEditModal(classItem)}
                        >
                          <Edit2 size={18} color="#FFFFFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.classCardActionButton}
                          onPress={() => handleDeleteClass(classItem.id)}
                        >
                          <Trash2 size={18} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    {classItem.notes && (
                      <View style={styles.classCardNotes}>
                        <Text style={styles.classCardNotesText}>
                          {classItem.notes}
                        </Text>
                      </View>
                    )}
                  </View>
                </LinearGradient>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={showAddModal || showEditModal}
        animationType="slide"
        transparent
        onRequestClose={() => {
          setShowAddModal(false);
          setShowEditModal(false);
          setEditingClass(null);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <BlurView intensity={30} style={styles.modalBlur}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {showEditModal ? t('editClass') : t('addClass')}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                    setEditingClass(null);
                    resetForm();
                  }}
                >
                  <X size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalScroll}>
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>{t('selectSubject')}</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.subjectsScroll}
                  >
                    {SUBJECTS.map((subject) => (
                      <TouchableOpacity
                        key={subject}
                        style={[
                          styles.subjectChip,
                          formData.subject === subject && styles.subjectChipActive,
                          { backgroundColor: SUBJECT_COLORS[subject] + '30' },
                        ]}
                        onPress={() => setFormData({ ...formData, subject })}
                      >
                        <Text
                          style={[
                            styles.subjectChipText,
                            formData.subject === subject && styles.subjectChipTextActive,
                            { color: SUBJECT_COLORS[subject] },
                          ]}
                        >
                          {getSubjectTranslation(subject)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>{t('selectDay')}</Text>
                  <View style={styles.daysGrid}>
                    {DAYS.map((day) => (
                      <TouchableOpacity
                        key={day}
                        style={[
                          styles.dayChip,
                          formData.dayOfWeek === day && styles.dayChipActive,
                        ]}
                        onPress={() => setFormData({ ...formData, dayOfWeek: day })}
                      >
                        <Text
                          style={[
                            styles.dayChipText,
                            formData.dayOfWeek === day && styles.dayChipTextActive,
                          ]}
                        >
                          {t(day.toLowerCase() as any)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>{t('classTime')}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="مثال: 8:00 - 9:00"
                    placeholderTextColor={colors.textLight}
                    value={formData.time}
                    onChangeText={(time) => setFormData({ ...formData, time })}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>{t('classNotes')}</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="ملاحظات إضافية..."
                    placeholderTextColor={colors.textLight}
                    value={formData.notes}
                    onChangeText={(notes) => setFormData({ ...formData, notes })}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                <View style={styles.modalActions}>
                  <Button
                    title={t('cancel')}
                    onPress={() => {
                      setShowAddModal(false);
                      setShowEditModal(false);
                      setEditingClass(null);
                      resetForm();
                    }}
                    variant="secondary"
                    style={styles.modalButton}
                  />
                  <Button
                    title={t('save')}
                    onPress={showEditModal ? handleEditClass : handleAddClass}
                    style={styles.modalButton}
                  />
                </View>
              </ScrollView>
            </View>
          </BlurView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  headerBlur: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  headerContent: {
    padding: Spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  daysScroll: {
    paddingVertical: Spacing.md,
  },
  daysScrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  dayTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginRight: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dayTabActive: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dayTabText: {
    fontSize: FontSize.md,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
  },
  dayTabTextActive: {
    color: '#FFFFFF',
  },
  dayBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayBadgeActive: {
    backgroundColor: '#FFFFFF',
  },
  dayBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.8)',
  },
  dayBadgeTextActive: {
    color: '#667eea',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  emptyState: {
    marginTop: 60,
    borderRadius: 24,
    overflow: 'hidden',
  },
  emptyBlur: {
    borderRadius: 24,
  },
  emptyContent: {
    padding: Spacing.xxl * 2,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: Spacing.xl,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: FontSize.md,
    color: 'rgba(255,255,255,0.7)',
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  classesList: {
    gap: Spacing.md,
  },
  classCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  classCardGradient: {
    padding: Spacing.lg,
  },
  classCardContent: {
    gap: Spacing.md,
  },
  classCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  classCardIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  classCardInfo: {
    flex: 1,
  },
  classCardSubject: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: Spacing.sm,
  },
  classCardTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  classCardTimeText: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  classCardActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  classCardActionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  classCardNotes: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  classCardNotesText: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.95)',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBlur: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    maxHeight: '85%',
    paddingTop: Spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalTitle: {
    fontSize: FontSize.xxl,
    fontWeight: 'bold',
    color: '#000',
  },
  modalScroll: {
    flex: 1,
  },
  formGroup: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  formLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: '#000',
    marginBottom: Spacing.md,
  },
  subjectsScroll: {
    flexDirection: 'row',
  },
  subjectChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xl,
    marginRight: Spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  subjectChipActive: {
    borderColor: 'currentColor',
  },
  subjectChipText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  subjectChipTextActive: {
    fontWeight: 'bold',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  dayChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(103, 126, 234, 0.1)',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayChipActive: {
    backgroundColor: 'rgba(103, 126, 234, 0.2)',
    borderColor: '#667eea',
  },
  dayChipText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: '#667eea',
  },
  dayChipTextActive: {
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: '#000',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  modalButton: {
    flex: 1,
  },
});
