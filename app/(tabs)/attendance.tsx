import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useData, AttendanceRecord, Student } from '@/contexts/DataContext';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { FontSize, Spacing, BorderRadius } from '@/constants/Colors';
import { Calendar, Check, X, Clock, Users, TrendingUp, Star, Sparkles, Award, Target, Heart, Zap, UserCheck, UserX, CalendarDays, ChartBar as BarChart3, BookOpen, ChevronRight, ChevronDown } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const StatCard = ({ icon: Icon, title, value, color, subtitle }: any) => {
  return (
    <View style={styles.statCard}>
      <BlurView intensity={30} style={styles.statCardBlur}>
        <LinearGradient
          colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
          style={styles.statCardGradient}
        >
          <View style={styles.statIcon}>
            <Icon size={20} color={color} />
          </View>
          <Text style={styles.statValue}>{value}</Text>
          <Text style={styles.statTitle}>{title}</Text>
          {subtitle && (
            <Text style={styles.statSubtitle}>{subtitle}</Text>
          )}
        </LinearGradient>
      </BlurView>
    </View>
  );
};

const ClassCard = ({ className, students, attendanceRate, onPress }: any) => {
  const { colors } = useTheme();

  const getAttendanceColor = (rate: number) => {
    if (rate >= 90) return '#10b981';
    if (rate >= 80) return '#f59e0b';
    if (rate >= 70) return '#f97316';
    return '#ef4444';
  };

  const attendanceColor = getAttendanceColor(attendanceRate);

  return (
    <View style={styles.classCardContainer}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
        <BlurView intensity={30} style={styles.classCardBlur}>
          <LinearGradient
            colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
            style={styles.classCardGradient}
          >
            <View style={styles.classCardContent}>
              <View style={styles.classInfo}>
                <View style={[styles.classIcon, { backgroundColor: '#667eea20' }]}>
                  <BookOpen size={28} color="#667eea" />
                </View>
                <View style={styles.classDetails}>
                  <Text style={[styles.className, { color: colors.text }]}>
                    {className}
                  </Text>
                  <Text style={[styles.classStudentCount, { color: colors.textSecondary }]}>
                    {students.length} طالب
                  </Text>
                </View>
              </View>

              <View style={styles.classStats}>
                <View style={[styles.attendanceRate, { backgroundColor: attendanceColor + '20' }]}>
                  <TrendingUp size={16} color={attendanceColor} />
                  <Text style={[styles.attendanceRateText, { color: attendanceColor }]}>
                    {attendanceRate}%
                  </Text>
                </View>
                <ChevronRight size={20} color={colors.textLight} />
              </View>
            </View>
          </LinearGradient>
        </BlurView>
      </TouchableOpacity>
    </View>
  );
};

const StudentAttendanceCard = ({ student, status, onToggle }: any) => {
  const { colors } = useTheme();

  const handleToggle = (newStatus: 'present' | 'absent') => {
    onToggle(student.id, student.name, newStatus);
  };

  const isPresent = status === 'present';
  const isAbsent = status === 'absent';

  return (
    <View style={styles.studentAttendanceCardContainer}>
      <BlurView intensity={20} style={styles.studentAttendanceCardBlur}>
        <LinearGradient
          colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
          style={styles.studentAttendanceCardGradient}
        >
          <View style={styles.studentAttendanceContent}>
            <View style={styles.studentAttendanceInfo}>
              <View style={[styles.studentAttendanceAvatar, { backgroundColor: '#667eea20' }]}>
                <Text style={[styles.studentAttendanceInitial, { color: '#667eea' }]}>
                  {student.name.charAt(0)}
                </Text>
              </View>
              <Text style={[styles.studentAttendanceName, { color: colors.text }]}>
                {student.name}
              </Text>
            </View>

            <View style={styles.attendanceButtons}>
              <TouchableOpacity
                style={[
                  styles.attendanceButton,
                  styles.presentButton,
                  isPresent && styles.activeButton,
                  {
                    backgroundColor: isPresent ? '#10b981' : 'rgba(16, 185, 129, 0.1)',
                    borderColor: '#10b981'
                  }
                ]}
                onPress={() => handleToggle('present')}
                activeOpacity={0.8}
              >
                <Check size={18} color={isPresent ? '#FFFFFF' : '#10b981'} />
                <Text style={[
                  styles.attendanceButtonText,
                  { color: isPresent ? '#FFFFFF' : '#10b981' }
                ]}>
                  حاضر
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.attendanceButton,
                  styles.absentButton,
                  isAbsent && styles.activeButton,
                  {
                    backgroundColor: isAbsent ? '#ef4444' : 'rgba(239, 68, 68, 0.1)',
                    borderColor: '#ef4444'
                  }
                ]}
                onPress={() => handleToggle('absent')}
                activeOpacity={0.8}
              >
                <X size={18} color={isAbsent ? '#FFFFFF' : '#ef4444'} />
                <Text style={[
                  styles.attendanceButtonText,
                  { color: isAbsent ? '#FFFFFF' : '#ef4444' }
                ]}>
                  غائب
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </BlurView>
    </View>
  );
};

const AttendanceHistoryCard = ({ record }: any) => {
  const { colors } = useTheme();

  const isPresent = record.status === 'present';
  const statusColor = isPresent ? '#10b981' : '#ef4444';

  return (
    <View style={styles.attendanceCardContainer}>
      <BlurView intensity={25} style={styles.attendanceCardBlur}>
        <LinearGradient
          colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
          style={styles.attendanceCardGradient}
        >
          <View style={styles.attendanceCardContent}>
            <View style={styles.attendanceInfo}>
              <View style={[styles.attendanceAvatar, { backgroundColor: statusColor + '20' }]}>
                {isPresent ? (
                  <UserCheck size={24} color={statusColor} />
                ) : (
                  <UserX size={24} color={statusColor} />
                )}
              </View>
              <View style={styles.attendanceDetails}>
                <Text style={[styles.attendanceStudentName, { color: colors.text }]}>
                  {record.studentName}
                </Text>
                <View style={styles.attendanceMeta}>
                  <View style={[styles.attendanceStatusBadge, { backgroundColor: statusColor + '15' }]}>
                    {isPresent ? (
                      <Check size={14} color={statusColor} />
                    ) : (
                      <X size={14} color={statusColor} />
                    )}
                    <Text style={[styles.attendanceStatusText, { color: statusColor }]}>
                      {isPresent ? 'حاضر' : 'غائب'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={[styles.attendanceIndicator, { backgroundColor: statusColor }]}>
              <View style={[styles.attendanceIndicatorDot, { backgroundColor: '#FFFFFF' }]} />
            </View>
          </View>
        </LinearGradient>
      </BlurView>
    </View>
  );
};

export default function AttendanceScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { students, attendance, markAttendance, getTodayAttendance } = useData();

  const [showMarkModal, setShowMarkModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState<Record<string, 'present' | 'absent'>>({});
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'classes' | 'history'>('classes');

  React.useEffect(() => {
    if (selectedClass) {
      const classStudents = students.filter(s => s.class === selectedClass);
      const dateAttendance = attendance.filter(record =>
        record.date === selectedDate &&
        classStudents.some(s => s.id === record.studentId)
      );

      const data: Record<string, 'present' | 'absent'> = {};

      dateAttendance.forEach(record => {
        data[record.studentId] = record.status;
      });

      classStudents.forEach(student => {
        if (!data[student.id]) {
          data[student.id] = 'present';
        }
      });

      setAttendanceData(data);
    }
  }, [selectedClass, selectedDate, attendance, students]);

  const groupStudentsByClass = () => {
    const grouped = students.reduce((acc, student) => {
      const className = student.class;
      if (!acc[className]) {
        acc[className] = [];
      }
      acc[className].push(student);
      return acc;
    }, {} as Record<string, Student[]>);

    return grouped;
  };

  const getClassAttendanceRate = (className: string) => {
    const classStudents = students.filter(s => s.class === className);
    if (classStudents.length === 0) return 0;

    const todayAttendance = getTodayAttendance();
    const classAttendance = todayAttendance.filter(record =>
      classStudents.some(s => s.id === record.studentId)
    );

    const presentCount = classAttendance.filter(record => record.status === 'present').length;

    if (classAttendance.length === 0) return 100;

    return Math.round((presentCount / classStudents.length) * 100);
  };

  const handleClassPress = (className: string) => {
    setSelectedClass(className);
    setShowMarkModal(true);
  };

  const toggleStudentAttendance = (studentId: string, studentName: string, status: 'present' | 'absent') => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const saveAttendance = () => {
    if (!selectedClass) return;

    setLoading(true);
    const classStudents = students.filter(s => s.class === selectedClass);
    const promises = Object.entries(attendanceData).map(([studentId, status]) => {
      const student = classStudents.find(s => s.id === studentId);
      if (student) {
        return markAttendance(studentId, student.name, status, selectedDate);
      }
      return Promise.resolve();
    });

    Promise.all(promises)
      .then(() => {
        setShowMarkModal(false);
        setSelectedClass(null);
        Alert.alert('تم الحفظ', 'تم حفظ الحضور بنجاح');
      })
      .catch(() => {
        Alert.alert('خطأ', 'فشل في حفظ الحضور');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const todayAttendance = getTodayAttendance();
  const presentToday = todayAttendance.filter(record => record.status === 'present').length;
  const absentToday = todayAttendance.filter(record => record.status === 'absent').length;
  const totalStudents = students.length;
  const attendanceRate = totalStudents > 0 && presentToday >= 0 ? Math.round((presentToday / totalStudents) * 100) : 0;

  const groupedStudents = groupStudentsByClass();
  const classNames = Object.keys(groupedStudents);

  const groupedAttendance = attendance
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .reduce((acc, record) => {
      const date = record.date;
      if (!acc[date]) acc[date] = [];
      acc[date].push(record);
      return acc;
    }, {} as Record<string, AttendanceRecord[]>);

  const recentDates = Object.keys(groupedAttendance).slice(0, 5);

  return (
    <View style={styles.container}>
      <View style={styles.backgroundContainer}>
        <LinearGradient
          colors={['#667eea', '#764ba2', '#f093fb', '#4facfe']}
          style={styles.gradientBackground}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </View>

      <View style={styles.header}>
        <BlurView intensity={40} style={styles.headerBlur}>
          <LinearGradient
            colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              <View style={styles.headerLeft}>
                <View style={[styles.headerIcon, { backgroundColor: '#667eea' }]}>
                  <Calendar size={28} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={[styles.headerTitle, { color: colors.text }]}>
                    الحضور والغياب
                  </Text>
                  <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                    {presentToday} حاضر • {absentToday} غائب من {totalStudents}
                  </Text>
                </View>
              </View>

              <View style={styles.viewModeToggle}>
                <TouchableOpacity
                  style={[
                    styles.viewModeButton,
                    viewMode === 'classes' && styles.activeViewMode,
                    { backgroundColor: viewMode === 'classes' ? '#667eea' : 'rgba(102, 126, 234, 0.2)' }
                  ]}
                  onPress={() => setViewMode('classes')}
                  activeOpacity={0.8}
                >
                  <BookOpen size={16} color={viewMode === 'classes' ? '#FFFFFF' : '#667eea'} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.viewModeButton,
                    viewMode === 'history' && styles.activeViewMode,
                    { backgroundColor: viewMode === 'history' ? '#667eea' : 'rgba(102, 126, 234, 0.2)' }
                  ]}
                  onPress={() => setViewMode('history')}
                  activeOpacity={0.8}
                >
                  <Clock size={16} color={viewMode === 'history' ? '#FFFFFF' : '#667eea'} />
                </TouchableOpacity>
              </View>
            </View>
          </LinearGradient>
        </BlurView>
      </View>

      <View style={styles.statsSection}>
        <View style={styles.statsGrid}>
          <StatCard
            icon={TrendingUp}
            title="نسبة الحضور"
            value={`${attendanceRate}%`}
            subtitle="اليوم"
            color="#10b981"
          />
          <StatCard
            icon={BookOpen}
            title="الصفوف"
            value={classNames.length.toString()}
            subtitle="صف"
            color="#667eea"
          />
          <StatCard
            icon={Users}
            title="إجمالي الطلاب"
            value={totalStudents.toString()}
            subtitle="طالب"
            color="#f093fb"
          />
        </View>
      </View>

      <View style={styles.content}>
        {students.length === 0 ? (
          <View style={styles.emptyState}>
            <BlurView intensity={30} style={styles.emptyStateBlur}>
              <LinearGradient
                colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
                style={styles.emptyStateGradient}
              >
                <View style={[styles.emptyStateIcon, { backgroundColor: '#667eea20' }]}>
                  <Calendar size={48} color="#667eea" />
                </View>
                <Text style={[styles.emptyStateTitle, { color: colors.text }]}>
                  أضف طلاب أولاً
                </Text>
                <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
                  تحتاج إلى إضافة طلاب قبل تسجيل الحضور
                </Text>
              </LinearGradient>
            </BlurView>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {viewMode === 'classes' ? (
              <>
                <Text style={[styles.sectionTitle, { color: '#FFFFFF' }]}>
                  الصفوف والشعب ({classNames.length})
                </Text>

                {classNames.length === 0 ? (
                  <View style={styles.emptyState}>
                    <BlurView intensity={30} style={styles.emptyStateBlur}>
                      <LinearGradient
                        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
                        style={styles.emptyStateGradient}
                      >
                        <View style={[styles.emptyStateIcon, { backgroundColor: '#667eea20' }]}>
                          <BookOpen size={48} color="#667eea" />
                        </View>
                        <Text style={[styles.emptyStateTitle, { color: colors.text }]}>
                          لا توجد صفوف
                        </Text>
                        <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
                          أضف طلاب في صفوف مختلفة لتظهر هنا
                        </Text>
                      </LinearGradient>
                    </BlurView>
                  </View>
                ) : (
                  classNames.map((className, index) => (
                    <ClassCard
                      key={className}
                      className={className}
                      students={groupedStudents[className]}
                      attendanceRate={getClassAttendanceRate(className)}
                      onPress={() => handleClassPress(className)}
                    />
                  ))
                )}
              </>
            ) : (
              <>
                <Text style={[styles.sectionTitle, { color: '#FFFFFF' }]}>
                  السجلات الأخيرة
                </Text>

                {recentDates.length === 0 ? (
                  <View style={styles.emptyState}>
                    <BlurView intensity={30} style={styles.emptyStateBlur}>
                      <LinearGradient
                        colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
                        style={styles.emptyStateGradient}
                      >
                        <View style={[styles.emptyStateIcon, { backgroundColor: '#667eea20' }]}>
                          <CalendarDays size={48} color="#667eea" />
                        </View>
                        <Text style={[styles.emptyStateTitle, { color: colors.text }]}>
                          لا توجد سجلات حضور
                        </Text>
                        <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
                          ابدأ بتسجيل حضور الطلاب
                        </Text>
                      </LinearGradient>
                    </BlurView>
                  </View>
                ) : (
                  recentDates.map((date, dateIndex) => {
                    const records = groupedAttendance[date];
                    const presentCount = records.filter(r => r.status === 'present').length;

                    return (
                      <View key={date} style={styles.dateSection}>
                        <View style={styles.dateSectionHeader}>
                          <BlurView intensity={25} style={styles.dateHeaderBlur}>
                            <LinearGradient
                              colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
                              style={styles.dateHeaderGradient}
                            >
                              <View style={styles.dateHeaderContent}>
                                <View style={styles.dateHeaderLeft}>
                                  <View style={[styles.dateHeaderIcon, { backgroundColor: '#667eea20' }]}>
                                    <Clock size={20} color="#667eea" />
                                  </View>
                                  <Text style={[styles.dateHeaderText, { color: colors.text }]}>
                                    {new Date(date).toLocaleDateString('ar-SA', {
                                      weekday: 'long',
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })}
                                  </Text>
                                </View>
                                <View style={[styles.dateHeaderBadge, { backgroundColor: '#10b98120' }]}>
                                  <Text style={[styles.dateHeaderBadgeText, { color: '#10b981' }]}>
                                    {presentCount}/{records.length}
                                  </Text>
                                </View>
                              </View>
                            </LinearGradient>
                          </BlurView>
                        </View>

                        <View style={styles.attendanceRecords}>
                          {records.map((record, recordIndex) => (
                            <AttendanceHistoryCard
                              key={record.id}
                              record={record}
                            />
                          ))}
                        </View>
                      </View>
                    );
                  })
                )}
              </>
            )}
          </ScrollView>
        )}
      </View>

      <Modal
        visible={showMarkModal}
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
                  تسجيل الحضور - {selectedClass}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowMarkModal(false);
                    setSelectedClass(null);
                  }}
                  style={styles.modalCloseButton}
                >
                  <Text style={styles.modalCloseButtonText}>إلغاء</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                <View style={styles.modalDateSection}>
                  <BlurView intensity={20} style={styles.modalDateBlur}>
                    <LinearGradient
                      colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
                      style={styles.modalDateGradient}
                    >
                      <View style={[styles.modalDateIcon, { backgroundColor: '#667eea20' }]}>
                        <CalendarDays size={24} color="#667eea" />
                      </View>
                      <Text style={[styles.modalDateText, { color: colors.text }]}>
                        {new Date(selectedDate).toLocaleDateString('ar-SA', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </Text>
                    </LinearGradient>
                  </BlurView>
                </View>

                {selectedClass && (
                  <View style={styles.studentsSection}>
                    <Text style={styles.modalSectionTitle}>
                      طلاب {selectedClass} ({groupedStudents[selectedClass]?.length || 0})
                    </Text>

                    {groupedStudents[selectedClass]?.map((student, index) => (
                      <StudentAttendanceCard
                        key={student.id}
                        student={student}
                        status={attendanceData[student.id]}
                        onToggle={toggleStudentAttendance}
                      />
                    ))}
                  </View>
                )}

                <TouchableOpacity
                  style={[styles.saveButton, { backgroundColor: '#10b981' }]}
                  onPress={saveAttendance}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#10b981', '#059669']}
                    style={styles.saveButtonGradient}
                  >
                    {loading ? (
                      <Text style={styles.saveButtonText}>جاري الحفظ...</Text>
                    ) : (
                      <>
                        <Text style={styles.saveButtonText}>حفظ الحضور</Text>
                        <Zap size={20} color="#FFFFFF" />
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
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
  viewModeToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderRadius: BorderRadius.lg,
    padding: 4,
  },
  viewModeButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginHorizontal: 2,
  },
  activeViewMode: {
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  statsSection: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    zIndex: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  statCardBlur: {
    borderRadius: 16,
  },
  statCardGradient: {
    padding: Spacing.md,
    alignItems: 'center',
    position: 'relative',
    minHeight: 80,
    justifyContent: 'center',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: Spacing.xs,
  },
  statTitle: {
    fontSize: FontSize.xs,
    color: '#6B7280',
    textAlign: 'center',
    fontWeight: '600',
  },
  statSubtitle: {
    fontSize: FontSize.xs,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: Spacing.xs,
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
    minHeight: 300,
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
  sectionTitle: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    marginBottom: Spacing.lg,
    textAlign: 'right',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  classCardContainer: {
    marginBottom: Spacing.lg,
  },
  classCardBlur: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  classCardGradient: {
    padding: Spacing.lg,
    position: 'relative',
  },
  classCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  classInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  classIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  classDetails: {
    flex: 1,
  },
  className: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
  },
  classStudentCount: {
    fontSize: FontSize.md,
    fontWeight: '500',
  },
  classStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  attendanceRate: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  attendanceRateText: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    marginLeft: Spacing.sm,
  },
  dateSection: {
    marginBottom: Spacing.xl,
  },
  dateSectionHeader: {
    marginBottom: Spacing.md,
  },
  dateHeaderBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  dateHeaderGradient: {
    padding: Spacing.md,
  },
  dateHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dateHeaderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  dateHeaderText: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    flex: 1,
  },
  dateHeaderBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  dateHeaderBadgeText: {
    fontSize: FontSize.sm,
    fontWeight: 'bold',
  },
  attendanceRecords: {
    gap: Spacing.md,
  },
  attendanceCardContainer: {
    marginBottom: Spacing.sm,
  },
  attendanceCardBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  attendanceCardGradient: {
    padding: Spacing.md,
    position: 'relative',
  },
  attendanceCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  attendanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  attendanceAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  attendanceDetails: {
    flex: 1,
  },
  attendanceStudentName: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
  },
  attendanceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attendanceStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  attendanceStatusText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginLeft: Spacing.xs,
  },
  attendanceIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  attendanceIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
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
    flex: 1,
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
  modalDateSection: {
    marginBottom: Spacing.xl,
  },
  modalDateBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  modalDateGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  modalDateIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  modalDateText: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    flex: 1,
  },
  studentsSection: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 24,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  modalSectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  studentAttendanceCardContainer: {
    marginBottom: Spacing.md,
  },
  studentAttendanceCardBlur: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  studentAttendanceCardGradient: {
    padding: Spacing.md,
  },
  studentAttendanceContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  studentAttendanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  studentAttendanceAvatar: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  studentAttendanceInitial: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  studentAttendanceName: {
    fontSize: FontSize.md,
    fontWeight: '600',
    flex: 1,
  },
  attendanceButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  attendanceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    minWidth: 80,
    justifyContent: 'center',
  },
  presentButton: {
  },
  absentButton: {
  },
  activeButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  attendanceButtonText: {
    fontSize: FontSize.sm,
    fontWeight: 'bold',
    marginLeft: Spacing.xs,
  },
  saveButton: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: Spacing.xxl,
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
