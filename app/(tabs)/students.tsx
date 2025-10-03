import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, Modal, Dimensions, Picker } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useData, Student } from '@/contexts/DataContext';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { FontSize, Spacing, BorderRadius } from '@/constants/Colors';
import { Users, Plus, CreditCard as Edit, Trash2, Camera, User, Phone, BookOpen, Star, Sparkles, Award, Target, Heart, Zap, ChevronDown, ChevronRight } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// قائمة الصفوف المتاحة
const AVAILABLE_CLASSES = [
  'الصف الأول أ',
  'الصف الأول ب',
  'الصف الثاني أ',
  'الصف الثاني ب',
  'الصف الثالث أ',
  'الصف الثالث ب',
  'الصف الرابع أ',
  'الصف الرابع ب',
  'الصف الخامس أ',
  'الصف الخامس ب',
  'الصف السادس أ',
  'الصف السادس ب',
];

const StudentCard = ({ student, onEdit, onDelete }: any) => {
  const { colors } = useTheme();

  return (
    <View style={styles.studentCardContainer}>
      <TouchableOpacity activeOpacity={0.9}>
        <BlurView intensity={30} style={styles.studentCardBlur}>
          <LinearGradient
            colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
            style={styles.studentCardGradient}
          >
            <View style={styles.studentCardGlow} />
            
            <View style={styles.studentContent}>
              <View style={styles.studentInfo}>
                <View style={styles.studentAvatarContainer}>
                  <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.studentAvatarGradient}
                  >
                    {student.photo ? (
                      <Image source={{ uri: student.photo }} style={styles.avatarImage} />
                    ) : (
                      <User size={28} color="#FFFFFF" />
                    )}
                  </LinearGradient>
                  <View style={[styles.avatarBadge, { backgroundColor: '#4ade80' }]}>
                    <Star size={12} color="#FFFFFF" />
                  </View>
                </View>
                
                <View style={styles.studentDetails}>
                  <Text style={[styles.studentName, { color: colors.text }]}>
                    {student.name}
                  </Text>
                  <View style={styles.studentMeta}>
                    <View style={[styles.metaIcon, { backgroundColor: '#f093fb20' }]}>
                      <Phone size={12} color="#f093fb" />
                    </View>
                    <Text style={[styles.studentMetaText, { color: colors.textSecondary }]}>
                      {student.parentContact}
                    </Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.studentActions}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#667eea' }]}
                  onPress={() => onEdit(student)}
                  activeOpacity={0.8}
                >
                  <Edit size={16} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#ef4444' }]}
                  onPress={() => onDelete(student)}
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

const ClassCard = ({ className, studentCount, isExpanded, onToggle, onDeleteClass }: any) => {
  const { colors } = useTheme();

  const handleDeleteClass = () => {
    Alert.alert(
      'حذف الصف',
      `هل أنت متأكد من حذف ${className} وجميع الطلاب المنتمين إليه؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'حذف', 
          style: 'destructive',
          onPress: onDeleteClass
        },
      ]
    );
  };

  return (
    <View style={styles.classCardContainer}>
      <BlurView intensity={30} style={styles.classCardBlur}>
        <LinearGradient
          colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
          style={styles.classCardGradient}
        >
          <View style={styles.classCardGlow} />
          
          <TouchableOpacity onPress={onToggle} activeOpacity={0.9} style={styles.classCardContent}>
            <View style={styles.classInfo}>
              <View style={[styles.classIcon, { backgroundColor: '#667eea20' }]}>
                <BookOpen size={24} color="#667eea" />
              </View>
              <View style={styles.classDetails}>
                <Text style={[styles.className, { color: colors.text }]}>
                  {className}
                </Text>
                <Text style={[styles.classStudentCount, { color: colors.textSecondary }]}>
                  {studentCount} طالب
                </Text>
              </View>
            </View>
            
            <View style={styles.classActions}>
              <TouchableOpacity
                style={[styles.deleteClassButton, { backgroundColor: '#ef4444' }]}
                onPress={handleDeleteClass}
                activeOpacity={0.8}
              >
                <Trash2 size={16} color="#FFFFFF" />
              </TouchableOpacity>
              
              <View style={{ transform: [{ rotate: isExpanded ? '90deg' : '0deg' }] }}>
                <ChevronRight size={20} color={colors.textLight} />
              </View>
            </View>
          </TouchableOpacity>
        </LinearGradient>
      </BlurView>
    </View>
  );
};

export default function StudentsScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { students, addStudent, updateStudent, deleteStudent, deleteAllStudents } = useData();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [expandedClasses, setExpandedClasses] = useState<Set<string>>(new Set());
  const [formData, setFormData] = useState({
    name: '',
    class: '',
    parentContact: '',
    photo: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setFormData({
      name: '',
      class: '',
      parentContact: '',
      photo: '',
    });
    setErrors({});
    setEditingStudent(null);
  };

  const handleAddStudent = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleEditStudent = (student: Student) => {
    setFormData({
      name: student.name,
      class: student.class,
      parentContact: student.parentContact,
      photo: student.photo || '',
    });
    setEditingStudent(student);
    setShowAddModal(true);
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setFormData(prev => ({ ...prev, photo: result.assets[0].uri }));
      }
    } catch (error) {
      Alert.alert('خطأ', 'فشل في اختيار الصورة');
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'الاسم مطلوب';
    }
    
    if (!formData.class.trim()) {
      newErrors.class = 'الفصل مطلوب';
    }
    
    if (!formData.parentContact.trim()) {
      newErrors.parentContact = 'رقم ولي الأمر مطلوب';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveStudent = () => {
    if (!validateForm()) return;

    setLoading(true);
    if (editingStudent) {
      updateStudent(editingStudent.id, {
        name: formData.name,
        class: formData.class,
        parentContact: formData.parentContact,
        photo: formData.photo,
      }).then(() => {
        setShowAddModal(false);
        resetForm();
      }).catch((error) => {
        Alert.alert('خطأ', 'فشل في تحديث الطالب');
      }).finally(() => {
        setLoading(false);
      });
    } else {
      addStudent({
        name: formData.name,
        class: formData.class,
        parentContact: formData.parentContact,
        photo: formData.photo,
      }).then(() => {
        setShowAddModal(false);
        resetForm();
      }).catch((error) => {
        Alert.alert('خطأ', 'فشل في إضافة الطالب');
      }).finally(() => {
        setLoading(false);
      });
    }
  };

  const handleDeleteStudent = (student: Student) => {
    Alert.alert(
      'حذف الطالب',
      `هل أنت متأكد من حذف ${student.name}؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { 
          text: 'حذف', 
          style: 'destructive',
          onPress: () => deleteStudent(student.id).catch(() => Alert.alert('خطأ', 'فشل في حذف الطالب'))
        },
      ]
    );
  };

  const handleDeleteClass = (className: string) => {
    const classStudents = students.filter(student => student.class === className);
    const promises = classStudents.map(student => deleteStudent(student.id));
    
    Promise.all(promises)
      .then(() => {
        setExpandedClasses(prev => {
          const newSet = new Set(prev);
          newSet.delete(className);
          return newSet;
        });
      })
      .catch(() => {
        Alert.alert('خطأ', 'فشل في حذف الصف');
      });
  };

  const toggleClassExpansion = (className: string) => {
    setExpandedClasses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(className)) {
        newSet.delete(className);
      } else {
        newSet.add(className);
      }
      return newSet;
    });
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // تجميع الطلاب حسب الصفوف
  const groupStudentsByClass = () => {
    const grouped = students.reduce((acc, student) => {
      const className = student.class;
      if (!acc[className]) {
        acc[className] = [];
      }
      acc[className].push(student);
      return acc;
    }, {} as Record<string, Student[]>);

    // ترتيب الصفوف حسب الترتيب المحدد
    const orderedClasses: Record<string, Student[]> = {};
    AVAILABLE_CLASSES.forEach(className => {
      if (grouped[className]) {
        orderedClasses[className] = grouped[className];
      }
    });

    return orderedClasses;
  };

  const groupedStudents = groupStudentsByClass();
  const totalClasses = Object.keys(groupedStudents).length;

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
            <Users size={24} color="rgba(255,255,255,0.7)" />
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
            <Heart size={18} color="rgba(255,255,255,0.7)" />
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
                  <Users size={28} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={[styles.headerTitle, { color: colors.text }]}>
                    الطلاب
                  </Text>
                  <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                    {students.length} طالب في {totalClasses} صف
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </BlurView>
      </View>

      {/* Classes List */}
      <View style={styles.content}>
        {students.length === 0 ? (
          <View style={styles.emptyState}>
            <BlurView intensity={30} style={styles.emptyStateBlur}>
              <LinearGradient
                colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
                style={styles.emptyStateGradient}
              >
                <View style={[styles.emptyStateIcon, { backgroundColor: '#667eea20' }]}>
                  <Users size={48} color="#667eea" />
                </View>
                <Text style={[styles.emptyStateTitle, { color: colors.text }]}>
                  لا يوجد طلاب بعد
                </Text>
                <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
                  ابدأ بإضافة طلابك لإدارة فصلك الدراسي
                </Text>
                <TouchableOpacity
                  style={[styles.emptyStateButton, { backgroundColor: '#667eea' }]}
                  onPress={handleAddStudent}
                  activeOpacity={0.8}
                >
                  <Plus size={20} color="#FFFFFF" />
                  <Text style={styles.emptyStateButtonText}>إضافة أول طالب</Text>
                </TouchableOpacity>
              </LinearGradient>
            </BlurView>
          </View>
        ) : (
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {Object.entries(groupedStudents).map(([className, classStudents], classIndex) => (
              <View key={className} style={styles.classSection}>
                <ClassCard
                  className={className}
                  studentCount={classStudents.length}
                  isExpanded={expandedClasses.has(className)}
                  onToggle={() => toggleClassExpansion(className)}
                  onDeleteClass={() => handleDeleteClass(className)}
                />
                
                {expandedClasses.has(className) && (
                  <View style={styles.studentsContainer}>
                    {classStudents.map((student, studentIndex) => (
                      <StudentCard
                        key={student.id}
                        student={student}
                        onEdit={handleEditStudent}
                        onDelete={handleDeleteStudent}
                      />
                    ))}
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Floating Action Button */}
      <View style={styles.fab}>
        <TouchableOpacity
          onPress={handleAddStudent}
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

      {/* Add/Edit Student Modal */}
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
                  {editingStudent ? 'تعديل الطالب' : 'إضافة طالب جديد'}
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
                {/* Photo Section */}
                <View style={styles.photoSection}>
                  <TouchableOpacity
                    style={styles.photoContainer}
                    onPress={pickImage}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={formData.photo ? ['transparent', 'transparent'] : ['#667eea20', '#764ba220']}
                      style={styles.photoGradient}
                    >
                      {formData.photo ? (
                        <Image source={{ uri: formData.photo }} style={styles.photo} />
                      ) : (
                        <User size={50} color="#667eea" />
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.cameraButton, { backgroundColor: '#667eea' }]}
                    onPress={pickImage}
                    activeOpacity={0.8}
                  >
                    <Camera size={18} color="#FFFFFF" />
                  </TouchableOpacity>
                  <Text style={styles.photoLabel}>اضغط لإضافة صورة</Text>
                </View>

                <View style={styles.formSection}>
                  <Input
                    label="اسم الطالب"
                    value={formData.name}
                    onChangeText={(value) => updateField('name', value)}
                    placeholder="أدخل اسم الطالب"
                    error={errors.name}
                    containerStyle={styles.inputContainer}
                  />
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.label}>الفصل الدراسي</Text>
                    <View style={[styles.pickerContainer, { borderColor: errors.class ? colors.error : colors.border, backgroundColor: 'rgba(255,255,255,0.9)' }]}>
                      <Picker
                        selectedValue={formData.class}
                        onValueChange={(value) => updateField('class', value)}
                        style={[styles.picker, { color: colors.text }]}
                      >
                        <Picker.Item label="اختر الصف..." value="" />
                        {AVAILABLE_CLASSES.map(className => (
                          <Picker.Item key={className} label={className} value={className} />
                        ))}
                      </Picker>
                    </View>
                    {errors.class && (
                      <Text style={[styles.errorText, { color: colors.error }]}>
                        {errors.class}
                      </Text>
                    )}
                  </View>

                  <Input
                    label="رقم ولي الأمر"
                    value={formData.parentContact}
                    onChangeText={(value) => updateField('parentContact', value)}
                    placeholder="+966xxxxxxxxx"
                    keyboardType="phone-pad"
                    error={errors.parentContact}
                    containerStyle={styles.inputContainer}
                  />

                  <TouchableOpacity
                    style={[styles.saveButton, { backgroundColor: '#667eea' }]}
                    onPress={handleSaveStudent}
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
                            {editingStudent ? 'حفظ التعديلات' : 'إضافة الطالب'}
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
  classSection: {
    marginBottom: Spacing.lg,
  },
  classCardContainer: {
    marginBottom: Spacing.md,
  },
  classCardBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  classCardGradient: {
    position: 'relative',
  },
  classCardGlow: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 22,
    backgroundColor: 'rgba(102, 126, 234, 0.3)',
    zIndex: -1,
  },
  classCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  classInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  classIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  classDetails: {
    flex: 1,
  },
  className: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  classStudentCount: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  classActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  deleteClassButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  studentsContainer: {
    paddingLeft: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.md,
  },
  studentCardContainer: {
    marginBottom: Spacing.sm,
  },
  studentCardBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  studentCardGradient: {
    padding: Spacing.md,
    position: 'relative',
  },
  studentCardGlow: {
    position: 'absolute',
    top: -1,
    left: -1,
    right: -1,
    bottom: -1,
    borderRadius: 21,
    backgroundColor: 'rgba(118, 75, 162, 0.3)',
    zIndex: -1,
  },
  studentContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  studentInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  studentAvatarContainer: {
    position: 'relative',
    marginRight: Spacing.md,
  },
  studentAvatarGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
  },
  studentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  studentMetaText: {
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  studentActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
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
  photoSection: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  photoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
    marginBottom: Spacing.md,
  },
  photoGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 40,
    right: '25%',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  photoLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FontSize.sm,
    fontWeight: '500',
  },
  formSection: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 24,
    padding: Spacing.lg,
  },
  inputContainer: {
    marginBottom: Spacing.lg,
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
});