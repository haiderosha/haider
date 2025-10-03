import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, Picker, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useData, Grade } from '@/contexts/DataContext';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { FontSize, Spacing, BorderRadius } from '@/constants/Colors';
import { GraduationCap, Plus, CreditCard as Edit, Trash2, TrendingUp, Calendar, Award, Star, Sparkles, Target, Zap } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const GradeCard = ({ grade, onEdit, onDelete }: any) => {
  const { colors } = useTheme();

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'assignment': return Award;
      case 'exam': return GraduationCap;
      case 'project': return Target;
      default: return Award;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'assignment': return '#667eea';
      case 'exam': return '#764ba2';
      case 'project': return '#f093fb';
      default: return '#667eea';
    }
  };

  const getGradeColor = (grade: number, maxGrade: number) => {
    const percentage = (Number(grade) / Number(maxGrade)) * 100;
    if (percentage >= 90) return '#10b981';
    if (percentage >= 80) return '#f59e0b';
    if (percentage >= 70) return '#f97316';
    if (percentage >= 60) return '#ef4444';
    return '#dc2626';
  };

  const TypeIcon = getTypeIcon(grade.type);
  const typeColor = getTypeColor(grade.type);
  const gradeColor = getGradeColor(grade.grade, grade.maxGrade);
  const percentage = Math.round((Number(grade.grade) / Number(grade.maxGrade)) * 100);

  return (
    <View style={styles.gradeCardContainer}>
      <TouchableOpacity activeOpacity={0.9}>
        <BlurView intensity={40} style={styles.gradeCardBlur}>
          <LinearGradient
            colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
            style={styles.gradeCardGradient}
          >
            <View style={styles.gradeCardHeader}>
              <View style={styles.gradeTypeSection}>
                <View style={[styles.typeIconContainer, { backgroundColor: typeColor + '20' }]}>
                  <TypeIcon size={24} color={typeColor} />
                </View>
                <View style={styles.gradeTypeInfo}>
                  <Text style={[styles.gradeTitle, { color: colors.text }]}>
                    {grade.title}
                  </Text>
                  <View style={styles.gradeMetaRow}>
                    <View style={[styles.typeChip, { backgroundColor: typeColor + '15' }]}>
                      <Text style={[styles.typeChipText, { color: typeColor }]}>
                        {grade.type}
                      </Text>
                    </View>
                    <View style={styles.dateContainer}>
                      <Calendar size={12} color={colors.textLight} />
                      <Text style={[styles.gradeDate, { color: colors.textLight }]}>
                        {grade.date}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
              
              <View style={styles.gradeScoreSection}>
                <View style={[styles.percentageCircle, { borderColor: gradeColor }]}>
                  <Text style={[styles.percentageText, { color: gradeColor }]}>
                    {percentage}%
                  </Text>
                </View>
                <Text style={[styles.gradeValue, { color: gradeColor }]}>
                  {grade.grade}/{grade.maxGrade}
                </Text>
              </View>
            </View>

            <View style={styles.gradeCardBody}>
              <Text style={[styles.studentName, { color: colors.text }]}>
                {grade.studentName}
              </Text>
              
              <View style={styles.gradeActions}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#667eea' }]}
                  onPress={() => onEdit(grade)}
                  activeOpacity={0.8}
                >
                  <Edit size={16} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#ef4444' }]}
                  onPress={() => onDelete(grade)}
                  activeOpacity={0.8}
                >
                  <Trash2 size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </BlurView>
      </TouchableOpacity>
    </View>
  );
};

export default function GradesScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { students, grades, addGrade, updateGrade, deleteGrade } = useData();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [formData, setFormData] = useState({
    studentId: '',
    studentName: '',
    type: 'assignment' as 'assignment' | 'exam' | 'project',
    title: '',
    grade: '',
    maxGrade: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setFormData({
      studentId: '',
      studentName: '',
      type: 'assignment',
      title: '',
      grade: '',
      maxGrade: '',
    });
    setErrors({});
    setEditingGrade(null);
  };

  const handleAddGrade = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleEditGrade = (grade: Grade) => {
    setFormData({
      studentId: grade.studentId,
      studentName: grade.studentName,
      type: grade.type,
      title: grade.title,
      grade: (grade.grade ?? 0).toString(),
      maxGrade: (grade.maxGrade ?? 0).toString(),
    });
    setEditingGrade(grade);
    setShowAddModal(true);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.studentId) {
      newErrors.student = 'Student is required';
    }
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.grade.trim()) {
      newErrors.grade = 'Grade is required';
    } else if (isNaN(Number(formData.grade))) {
      newErrors.grade = 'Grade must be a number';
    }
    
    if (!formData.maxGrade.trim()) {
      newErrors.maxGrade = 'Max grade is required';
    } else if (isNaN(Number(formData.maxGrade))) {
      newErrors.maxGrade = 'Max grade must be a number';
    }
    
    if (Number(formData.grade) > Number(formData.maxGrade)) {
      newErrors.grade = 'Grade cannot exceed max grade';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveGrade = () => {
    if (!validateForm()) return;

    setLoading(true);
    const gradeData = {
      studentId: formData.studentId,
      studentName: formData.studentName,
      type: formData.type,
      title: formData.title,
      grade: Number(formData.grade),
      maxGrade: Number(formData.maxGrade),
      date: new Date().toISOString().split('T')[0],
    };

    if (editingGrade) {
      updateGrade(editingGrade.id, gradeData)
        .then(() => {
          setShowAddModal(false);
          resetForm();
        })
        .catch(() => Alert.alert('خطأ', 'فشل في تحديث الدرجة'))
        .finally(() => setLoading(false));
    } else {
      addGrade(gradeData)
        .then(() => {
          setShowAddModal(false);
          resetForm();
        })
        .catch(() => Alert.alert('خطأ', 'فشل في إضافة الدرجة'))
        .finally(() => setLoading(false));
    }
  };

  const handleDeleteGrade = (grade: Grade) => {
    Alert.alert(
      'Delete Grade',
      `Are you sure you want to delete this grade for ${grade.studentName}?`,
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('delete'), 
          style: 'destructive',
          onPress: () => deleteGrade(grade.id).catch(() => Alert.alert('خطأ', 'فشل في حذف الدرجة'))
        },
      ]
    );
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleStudentSelect = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (student) {
      updateField('studentId', studentId);
      updateField('studentName', student.name);
    }
  };

  // Calculate statistics
  const averageGrade = grades.length > 0 && grades.some(g => g.grade > 0 && g.maxGrade > 0)
    ? grades
        .filter(g => g.grade > 0 && g.maxGrade > 0)
        .reduce((sum, grade) => sum + (Number(grade.grade) / Number(grade.maxGrade) * 100), 0) / grades.filter(g => g.grade > 0 && g.maxGrade > 0).length
    : 0;

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <View style={styles.backgroundContainer}>
        <LinearGradient
          colors={['#667eea', '#764ba2', '#f093fb', '#4facfe']}
          style={styles.gradientBackground}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </View>

      {/* Floating Background Elements */}
      <View style={styles.floatingElements}>
        <View style={[styles.floatingIcon, { top: '8%', left: '5%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <GraduationCap size={24} color="rgba(255,255,255,0.7)" />
          </View>
        </View>
        
        <View style={[styles.floatingIcon, { top: '12%', right: '8%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Star size={20} color="rgba(255,255,255,0.7)" />
          </View>
        </View>
        
        <View style={[styles.floatingIcon, { top: '75%', left: '10%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Award size={22} color="rgba(255,255,255,0.7)" />
          </View>
        </View>
        
        <View style={[styles.floatingIcon, { top: '80%', right: '5%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Sparkles size={18} color="rgba(255,255,255,0.7)" />
          </View>
        </View>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <BlurView intensity={40} style={styles.headerBlur}>
          <LinearGradient
            colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              <View style={styles.headerLeft}>
                <View style={[styles.headerIcon, { backgroundColor: '#667eea' }]}>
                  <GraduationCap size={28} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={[styles.headerTitle, { color: colors.text }]}>
                    الدرجات
                  </Text>
                  <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                    {grades.length} درجة • {Math.round(averageGrade)}% متوسط
                  </Text>
                </View>
              </View>
              
              <View style={styles.statsContainer}>
                <View style={[styles.statBadge, { backgroundColor: '#667eea20' }]}>
                  <TrendingUp size={16} color="#667eea" />
                  <Text style={[styles.statBadgeText, { color: '#10b981' }]}>
                    {Math.round(averageGrade)}%
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </BlurView>
      </View>

      {/* Grades List */}
      <View style={styles.content}>
        {students.length === 0 ? (
          <View style={styles.emptyState}>
            <BlurView intensity={30} style={styles.emptyStateBlur}>
              <LinearGradient
                colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
                style={styles.emptyStateGradient}
              >
                <View style={[styles.emptyStateIcon, { backgroundColor: '#667eea20' }]}>
                  <GraduationCap size={48} color="#667eea" />
                </View>
                <Text style={[styles.emptyStateTitle, { color: colors.text }]}>
                  أضف طلاب أولاً
                </Text>
                <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
                  تحتاج إلى إضافة طلاب قبل تسجيل الدرجات
                </Text>
              </LinearGradient>
            </BlurView>
          </View>
        ) : grades.length === 0 ? (
          <View style={styles.emptyState}>
            <BlurView intensity={30} style={styles.emptyStateBlur}>
              <LinearGradient
                colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
                style={styles.emptyStateGradient}
              >
                <View style={[styles.emptyStateIcon, { backgroundColor: '#667eea20' }]}>
                  <GraduationCap size={48} color="#667eea" />
                </View>
                <Text style={[styles.emptyStateTitle, { color: colors.text }]}>
                  لا توجد درجات بعد
                </Text>
                <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
                  ابدأ بإضافة درجات لطلابك
                </Text>
                <TouchableOpacity
                  style={[styles.emptyStateButton, { backgroundColor: '#667eea' }]}
                  onPress={handleAddGrade}
                  activeOpacity={0.8}
                >
                  <Plus size={20} color="#FFFFFF" />
                  <Text style={styles.emptyStateButtonText}>إضافة أول درجة</Text>
                </TouchableOpacity>
              </LinearGradient>
            </BlurView>
          </View>
        ) : (
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {grades.map((grade, index) => (
              <GradeCard
                key={grade.id}
                grade={grade}
                onEdit={handleEditGrade}
                onDelete={handleDeleteGrade}
              />
            ))}
          </ScrollView>
        )}
      </View>

      {/* Floating Action Button */}
      {students.length > 0 && (
        <View style={styles.fab}>
          <TouchableOpacity
            onPress={handleAddGrade}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.fabGradient}
            >
              <Plus size={28} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      {/* Add/Edit Grade Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.modalBackground}
          >
            <BlurView intensity={50} style={styles.modalBlur}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingGrade ? 'تعديل الدرجة' : 'إضافة درجة جديدة'}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  style={styles.modalCloseButton}
                >
                  <Text style={styles.modalCloseButtonText}>إلغاء</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                <View style={styles.formSection}>
                  {/* Student Selection */}
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>الطالب</Text>
                    <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                      <Picker
                        selectedValue={formData.studentId}
                        onValueChange={handleStudentSelect}
                        style={[styles.picker, { color: colors.text }]}
                      >
                        <Picker.Item label="اختر طالب..." value="" />
                        {students.map(student => (
                          <Picker.Item key={student.id} label={student.name} value={student.id} />
                        ))}
                      </Picker>
                    </View>
                    {errors.student && (
                      <Text style={[styles.errorText, { color: colors.error }]}>
                        {errors.student}
                      </Text>
                    )}
                  </View>

                  {/* Grade Type */}
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>نوع الدرجة</Text>
                    <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.surface }]}>
                      <Picker
                        selectedValue={formData.type}
                        onValueChange={(value) => updateField('type', value)}
                        style={[styles.picker, { color: colors.text }]}
                      >
                        <Picker.Item label="واجب" value="assignment" />
                        <Picker.Item label="امتحان" value="exam" />
                        <Picker.Item label="مشروع" value="project" />
                      </Picker>
                    </View>
                  </View>

                  <Input
                    label="العنوان"
                    value={formData.title}
                    onChangeText={(value) => updateField('title', value)}
                    placeholder="امتحان الرياضيات الأول"
                    error={errors.title}
                    containerStyle={styles.inputContainer}
                  />

                  <View style={styles.gradeInputs}>
                    <Input
                      label="الدرجة"
                      value={formData.grade}
                      onChangeText={(value) => updateField('grade', value)}
                      placeholder="85"
                      keyboardType="numeric"
                      error={errors.grade}
                      containerStyle={[styles.inputContainer, { flex: 1, marginRight: Spacing.md }]}
                    />

                    <Input
                      label="الدرجة الكاملة"
                      value={formData.maxGrade}
                      onChangeText={(value) => updateField('maxGrade', value)}
                      placeholder="100"
                      keyboardType="numeric"
                      error={errors.maxGrade}
                      containerStyle={[styles.inputContainer, { flex: 1 }]}
                    />
                  </View>

                  <TouchableOpacity
                    style={[styles.saveButton, { backgroundColor: '#667eea' }]}
                    onPress={handleSaveGrade}
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#667eea', '#764ba2']}
                      style={styles.saveButtonGradient}
                    >
                      {loading ? (
                        <Text style={styles.saveButtonText}>جاري الحفظ...</Text>
                      ) : (
                        <>
                          <Text style={styles.saveButtonText}>
                            {editingGrade ? 'حفظ التعديلات' : 'إضافة الدرجة'}
                          </Text>
                          <Zap size={20} color="#FFFFFF" />
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </BlurView>
          </LinearGradient>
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
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gradientBackground: {
    flex: 1,
  },
  floatingElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  floatingIcon: {
    position: 'absolute',
  },
  floatingIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    zIndex: 2,
  },
  headerBlur: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  headerGradient: {
    padding: Spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: FontSize.md,
  },
  statsContainer: {
    alignItems: 'flex-end',
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.xl,
  },
  statBadgeText: {
    fontSize: FontSize.sm,
    fontWeight: 'bold',
    marginLeft: Spacing.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    zIndex: 2,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  emptyStateBlur: {
    borderRadius: 32,
    overflow: 'hidden',
    width: '100%',
  },
  emptyStateGradient: {
    padding: Spacing.xxl,
    alignItems: 'center',
  },
  emptyStateIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  emptyStateTitle: {
    fontSize: FontSize.xxl,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  emptyStateText: {
    fontSize: FontSize.md,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xxl,
  },
  emptyStateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.xl,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  emptyStateButtonText: {
    color: '#FFFFFF',
    fontSize: FontSize.md,
    fontWeight: 'bold',
    marginLeft: Spacing.sm,
  },
  gradeCardContainer: {
    marginBottom: Spacing.lg,
  },
  gradeCardBlur: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  gradeCardGradient: {
    padding: Spacing.lg,
    position: 'relative',
  },
  gradeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  gradeTypeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  typeIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  gradeTypeInfo: {
    flex: 1,
  },
  gradeTitle: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
  },
  gradeMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  typeChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  typeChipText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gradeDate: {
    fontSize: FontSize.xs,
    marginLeft: Spacing.xs,
  },
  gradeScoreSection: {
    alignItems: 'center',
  },
  percentageCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  percentageText: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
  },
  gradeValue: {
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  gradeCardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  studentName: {
    fontSize: FontSize.md,
    fontWeight: '600',
    flex: 1,
  },
  gradeActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    zIndex: 10,
  },
  fabGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 16,
  },
  modalContainer: {
    flex: 1,
  },
  modalBackground: {
    flex: 1,
  },
  modalBlur: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  modalCloseButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  modalCloseButtonText: {
    color: '#FFFFFF',
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  formSection: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 24,
    padding: Spacing.lg,
  },
  inputContainer: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    color: '#FFFFFF',
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  picker: {
    height: 44,
  },
  errorText: {
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
  },
  gradeInputs: {
    flexDirection: 'row',
  },
  saveButton: {
    marginTop: Spacing.lg,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  saveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    marginRight: Spacing.sm,
  },
});