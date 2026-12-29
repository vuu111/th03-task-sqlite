import { Pressable, StyleSheet, Text, View } from 'react-native';

function formatCreatedAt(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} lúc ${hours}:${minutes}`;
}

export default function TaskRow({
  task,
  isEditing,
  onToggle,
  onEdit,
  onDelete,
}) {
  const createdLabel = formatCreatedAt(task.created_at);

  return (
    <View
      style={[
        styles.row,
        task.completed && styles.rowCompleted,
        isEditing && styles.rowEditing,
      ]}
    >
      <Pressable
        onPress={() => onToggle(task)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={`Đánh dấu ${task.title}`}
        style={[
          styles.checkbox,
          task.completed && styles.checkboxChecked,
        ]}
      >
        {task.completed ? <Text style={styles.checkmark}>✓</Text> : null}
      </Pressable>

      <Pressable
        onPress={() => onToggle(task)}
        style={styles.textWrap}
      >
        <Text
          style={[
            styles.title,
            task.completed && styles.titleCompleted,
          ]}
        >
          {task.title}
        </Text>
        <Text style={styles.meta}>
          #{task.id}
          {createdLabel ? ` · ${createdLabel}` : ''}
          {task.completed ? ' · Đã xong' : ' · Chưa xong'}
        </Text>
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onEdit(task)}
          accessibilityRole="button"
          accessibilityLabel={`Sửa công việc ${task.title}`}
          style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
        >
          <Text style={styles.editBtnText}>Sửa</Text>
        </Pressable>
        <Pressable
          onPress={() => onDelete(task)}
          accessibilityRole="button"
          accessibilityLabel={`Xóa công việc ${task.title}`}
          style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}
        >
          <Text style={styles.deleteBtnText}>Xóa</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 13,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#DEE6E1',
    gap: 11,
  },
  rowCompleted: {
    backgroundColor: '#F6FAF7',
    borderColor: '#D6E4DC',
  },
  rowEditing: {
    borderColor: '#277454',
    backgroundColor: '#EEF6F2',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#8CA397',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxChecked: {
    backgroundColor: '#277454',
    borderColor: '#277454',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 16,
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    color: '#1F2A24',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#73827A',
  },
  meta: {
    marginTop: 3,
    fontSize: 11.5,
    color: '#6F7D75',
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  editBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#EAF4EE',
    borderWidth: 1,
    borderColor: '#CBE0D3',
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1F5C43',
  },
  deleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FDECEC',
    borderWidth: 1,
    borderColor: '#F2C6C6',
  },
  deleteBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B42318',
  },
  pressed: {
    opacity: 0.72,
  },
});
