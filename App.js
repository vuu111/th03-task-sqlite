import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import TaskRow from './src/components/TaskRow';
import {
  deleteTask,
  initDatabase,
  insertTask,
  loadTasks,
  MAX_TASK_TITLE_LENGTH,
  updateTask,
} from './src/db/tasksDb';

const FILTER_OPTIONS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending', label: 'Chưa xong' },
  { key: 'done', label: 'Đã xong' },
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [dbReady, setDbReady] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');

  const [inputText, setInputText] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all');

  const refreshTasks = useCallback(async () => {
    const rows = await loadTasks();
    setTasks(rows);
  }, []);

  const bootstrapDatabase = useCallback(async () => {
    setInitializing(true);
    setError('');
    try {
      await initDatabase();
      await refreshTasks();
      setDbReady(true);
    } catch (err) {
      setDbReady(false);
      setError(
        `Không thể khởi tạo cơ sở dữ liệu SQLite: ${
          err instanceof Error ? err.message : 'Lỗi không xác định'
        }`
      );
    } finally {
      setInitializing(false);
    }
  }, [refreshTasks]);

  useEffect(() => {
    bootstrapDatabase();
  }, [bootstrapDatabase]);

  const handleSubmit = async () => {
    if (!dbReady || saving) return;

    const trimmed = inputText.trim();
    if (!trimmed) {
      setFormError('Vui lòng nhập tên công việc (không để trống).');
      return;
    }

    if (trimmed.length > MAX_TASK_TITLE_LENGTH) {
      setFormError(
        `Tên công việc tối đa ${MAX_TASK_TITLE_LENGTH} ký tự.`
      );
      return;
    }

    setFormError('');
    setError('');
    setSaving(true);

    try {
      if (editingTaskId !== null) {
        await updateTask(editingTaskId, { title: trimmed });
      } else {
        await insertTask(trimmed);
      }
      await refreshTasks();
      setInputText('');
      setEditingTaskId(null);
      Keyboard.dismiss();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Không thể lưu công việc vào SQLite.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = (task) => {
    setEditingTaskId(task.id);
    setInputText(task.title);
    setFormError('');
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setInputText('');
    setFormError('');
  };

  const handleToggleTask = async (task) => {
    if (!dbReady) return;
    setError('');
    try {
      await updateTask(task.id, { completed: !task.completed });
      await refreshTasks();
    } catch (err) {
      setError(
        `Không thể cập nhật trạng thái: ${
          err instanceof Error ? err.message : 'Lỗi SQLite'
        }`
      );
    }
  };

  const handleConfirmDelete = (task) => {
    const performDelete = async () => {
      setError('');
      try {
        await deleteTask(task.id);
        if (editingTaskId === task.id) {
          setEditingTaskId(null);
          setInputText('');
          setFormError('');
        }
        await refreshTasks();
      } catch (err) {
        setError(
          `Không thể xóa công việc: ${
            err instanceof Error ? err.message : 'Lỗi SQLite'
          }`
        );
      }
    };

    const message = `Bạn có chắc muốn xóa "${task.title}" khỏi thiết bị?`;
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(message)) {
        performDelete();
      }
      return;
    }

    Alert.alert('Xóa công việc', message, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: performDelete,
      },
    ]);
  };

  const completedCount = useMemo(
    () => tasks.filter((item) => item.completed).length,
    [tasks]
  );

  const visibleTasks = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filterMode === 'pending' && task.completed) return false;
      if (filterMode === 'done' && !task.completed) return false;
      if (keyword && !task.title.toLowerCase().includes(keyword)) return false;
      return true;
    });
  }, [tasks, searchQuery, filterMode]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>TH03 · EXPO-SQLITE</Text>
            <Text style={styles.heading}>Quản lý công việc</Text>
          </View>
          <View style={styles.statBadge}>
            <Text style={styles.statText}>
              {completedCount}/{tasks.length} xong
            </Text>
          </View>
        </View>

        {initializing ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#277454" />
            <Text style={styles.centerTitle}>Đang mở cơ sở dữ liệu SQLite...</Text>
          </View>
        ) : !dbReady ? (
          <View style={styles.fatalErrorBox}>
            <Text style={styles.fatalErrorTitle}>Lỗi khởi tạo SQLite</Text>
            <Text style={styles.fatalErrorDesc}>{error}</Text>
            <Pressable
              onPress={bootstrapDatabase}
              style={styles.retryDbBtn}
            >
              <Text style={styles.retryDbBtnText}>Thử lại</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.formCard}>
              <View style={styles.formHeaderRow}>
                <Text style={styles.formLabel}>
                  {editingTaskId !== null
                    ? `Đang sửa công việc #${editingTaskId}`
                    : 'Thêm công việc mới'}
                </Text>
                <Text style={styles.charCount}>
                  {inputText.length}/{MAX_TASK_TITLE_LENGTH}
                </Text>
              </View>

              <View style={styles.inputRow}>
                <TextInput
                  value={inputText}
                  onChangeText={(value) => {
                    setInputText(value);
                    if (formError) setFormError('');
                  }}
                  placeholder="Ví dụ: Hoàn thành báo cáo TH03"
                  placeholderTextColor="#8B9991"
                  maxLength={MAX_TASK_TITLE_LENGTH}
                  style={styles.taskInput}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <Pressable
                  onPress={handleSubmit}
                  disabled={saving}
                  accessibilityRole="button"
                  accessibilityLabel={
                    editingTaskId !== null
                      ? 'Lưu sửa công việc'
                      : 'Thêm công việc'
                  }
                  style={({ pressed }) => [
                    styles.submitBtn,
                    saving && styles.disabledBtn,
                    pressed && !saving && styles.pressed,
                  ]}
                >
                  <Text style={styles.submitBtnText}>
                    {saving
                      ? '...'
                      : editingTaskId !== null
                      ? 'Lưu sửa'
                      : 'Thêm'}
                  </Text>
                </Pressable>
              </View>

              {editingTaskId !== null ? (
                <Pressable
                  onPress={handleCancelEdit}
                  style={styles.cancelEditBtn}
                >
                  <Text style={styles.cancelEditText}>Hủy chỉnh sửa</Text>
                </Pressable>
              ) : null}

              {formError ? (
                <Text style={styles.formErrorText}>{formError}</Text>
              ) : null}
            </View>

            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.searchWrapper}>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Tìm kiếm công việc..."
                placeholderTextColor="#8B9991"
                style={styles.searchInput}
                returnKeyType="search"
                clearButtonMode="while-editing"
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  onPress={() => setSearchQuery('')}
                  accessibilityRole="button"
                  accessibilityLabel="Xóa từ khóa tìm kiếm"
                  style={styles.clearBtn}
                >
                  <Text style={styles.clearBtnText}>✕</Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.filterRow}>
              {FILTER_OPTIONS.map((option) => {
                const active = filterMode === option.key;
                return (
                  <Pressable
                    key={option.key}
                    onPress={() => setFilterMode(option.key)}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <FlatList
              data={visibleTasks}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TaskRow
                  task={item}
                  isEditing={editingTaskId === item.id}
                  onToggle={handleToggleTask}
                  onEdit={handleStartEdit}
                  onDelete={handleConfirmDelete}
                />
              )}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={
                visibleTasks.length === 0
                  ? styles.emptyContainer
                  : styles.listContent
              }
              ListEmptyComponent={
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyTitle}>
                    {tasks.length === 0
                      ? 'Chưa có công việc nào'
                      : 'Không tìm thấy công việc phù hợp'}
                  </Text>
                  <Text style={styles.emptyDesc}>
                    {tasks.length === 0
                      ? 'Thêm công việc mới ở ô phía trên. Dữ liệu sẽ được lưu bền vững bằng SQLite trên thiết bị.'
                      : 'Hãy thử đổi từ khóa tìm kiếm hoặc chuyển bộ lọc trạng thái.'}
                  </Text>
                  {tasks.length > 0 ? (
                    <Pressable
                      onPress={() => {
                        setSearchQuery('');
                        setFilterMode('all');
                      }}
                      style={styles.resetBtn}
                    >
                      <Text style={styles.resetBtnText}>Hiển thị tất cả</Text>
                    </Pressable>
                  ) : null}
                </View>
              }
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F6F4',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#277454',
    marginBottom: 2,
  },
  heading: {
    fontSize: 25,
    fontWeight: '800',
    color: '#1F2A24',
    letterSpacing: -0.4,
  },
  statBadge: {
    backgroundColor: '#E3F1EA',
    borderWidth: 1,
    borderColor: '#C2DEC9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1F5C43',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  centerTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#34423A',
  },
  fatalErrorBox: {
    marginTop: 32,
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#F3C7C7',
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
  },
  fatalErrorTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#B42318',
    marginBottom: 8,
  },
  fatalErrorDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6E2B26',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryDbBtn: {
    backgroundColor: '#B42318',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
  },
  retryDbBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DAE4DE',
    marginBottom: 12,
  },
  formHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2A3A32',
  },
  charCount: {
    fontSize: 11.5,
    color: '#73827A',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  taskInput: {
    flex: 1,
    backgroundColor: '#F8FAF9',
    borderWidth: 1,
    borderColor: '#D6E0DA',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2A24',
  },
  submitBtn: {
    backgroundColor: '#277454',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 10,
    minWidth: 74,
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.82,
  },
  cancelEditBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  cancelEditText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#B42318',
  },
  formErrorText: {
    marginTop: 8,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#B42318',
  },
  errorBanner: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#F3C7C7',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  errorBannerText: {
    color: '#912018',
    fontSize: 12.5,
    fontWeight: '600',
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DAE4DE',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1F2A24',
  },
  clearBtn: {
    padding: 6,
  },
  clearBtnText: {
    color: '#6F7D75',
    fontSize: 14,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6E0DA',
  },
  filterChipActive: {
    backgroundColor: '#277454',
    borderColor: '#277454',
  },
  filterChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#46574E',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingBottom: 28,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DEE6E1',
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1F2A24',
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: '#627169',
    textAlign: 'center',
    marginBottom: 14,
  },
  resetBtn: {
    backgroundColor: '#E3F1EA',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  resetBtnText: {
    color: '#1F5C43',
    fontSize: 13,
    fontWeight: '700',
  },
});
