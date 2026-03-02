// 时间段配置（根据空课表模板）
const days = [
    { id: 0, label: '周一' },
    { id: 1, label: '周二' },
    { id: 2, label: '周三' },
    { id: 3, label: '周四' },
    { id: 4, label: '周五' },
    { id: 5, label: '周六' },
    { id: 6, label: '周日' }
];

// 周一到周五的时间段
const weekdaySlots = [
    { id: 1, label: '早上', startTime: '08:30', endTime: '09:45' },
    { id: 2, label: '第一大节', startTime: '09:45', endTime: '11:35' },
    { id: 3, label: '午休', startTime: '11:35', endTime: '13:10' },
    { id: 4, label: '第三大节', startTime: '13:10', endTime: '14:55' },
    { id: 5, label: '第四大节', startTime: '14:55', endTime: '16:45' },
    { id: 6, label: '晚修', startTime: '16:45', endTime: '17:40' },
    { id: 7, label: '收底', startTime: '17:40', endTime: '20:00' }
];

// 周末的时间段（去掉早上，从9:30开始，每2小时一节，最后一节到9点为1.5小时）
const weekendSlots = [
    { id: 1, label: '第一节', startTime: '09:30', endTime: '11:30' },
    { id: 2, label: '第二节', startTime: '11:30', endTime: '13:30' },
    { id: 3, label: '第三节', startTime: '13:30', endTime: '15:30' },
    { id: 4, label: '第四节', startTime: '15:30', endTime: '17:30' },
    { id: 5, label: '第五节', startTime: '17:30', endTime: '19:30' },
    { id: 6, label: '收底', startTime: '19:30', endTime: '21:00' }
];

// 根据星期几获取对应的时间段
function getTimeSlotsForDay(dayId) {
    // dayId: 0-4是周一到周五，5-6是周六周日
    if (dayId >= 0 && dayId <= 4) {
        return weekdaySlots;
    } else {
        return weekendSlots;
    }
}

// 存储选择状态：true=有课，false=空课
let busySlots = {};

// 初始化表格
function initTable() {
    initWeekdayTable();
    initWeekendTable();
}

// 初始化周一到周五表格
function initWeekdayTable() {
    const tbody = document.getElementById('weekdayTableBody');
    tbody.innerHTML = '';

    const weekdayDays = days.slice(0, 5); // 周一到周五

    weekdaySlots.forEach(slot => {
        const tr = document.createElement('tr');

        // 时段列
        const tdSlot = document.createElement('td');
        tdSlot.textContent = slot.label;
        tr.appendChild(tdSlot);

        // 时间列
        const tdTime = document.createElement('td');
        tdTime.textContent = `${slot.startTime} - ${slot.endTime}`;
        tr.appendChild(tdTime);

        // 周一到周五的按钮
        weekdayDays.forEach(day => {
            const td = document.createElement('td');
            const btn = document.createElement('button');
            btn.className = 'slot-btn free';
            btn.textContent = '☐ 空课';
            btn.onclick = () => toggleSlot(slot.id, day.id);
            td.appendChild(btn);
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });
}

// 初始化周末表格
function initWeekendTable() {
    const tbody = document.getElementById('weekendTableBody');
    tbody.innerHTML = '';

    const weekendDays = days.slice(5, 7); // 周六周日

    weekendSlots.forEach(slot => {
        const tr = document.createElement('tr');

        // 时段列
        const tdSlot = document.createElement('td');
        tdSlot.textContent = slot.label;
        tr.appendChild(tdSlot);

        // 时间列
        const tdTime = document.createElement('td');
        tdTime.textContent = `${slot.startTime} - ${slot.endTime}`;
        tr.appendChild(tdTime);

        // 周六周日的按钮
        weekendDays.forEach(day => {
            const td = document.createElement('td');
            const btn = document.createElement('button');
            btn.className = 'slot-btn free';
            btn.textContent = '☐ 空课';
            btn.onclick = () => toggleSlot(slot.id, day.id);
            td.appendChild(btn);
            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });
}

// 判断某个时段是否有课
function isBusy(slotId, dayId) {
    return busySlots[`${dayId}_${slotId}`] === true;
}

// 切换时段状态
function toggleSlot(slotId, dayId) {
    const key = `${dayId}_${slotId}`;
    busySlots[key] = !busySlots[key];
    updateButton(slotId, dayId);
    updateStats();
}

// 更新按钮状态
function updateButton(slotId, dayId) {
    // 判断是哪个表格
    const isWeekday = dayId >= 0 && dayId <= 4;
    const tbodyId = isWeekday ? 'weekdayTableBody' : 'weekendTableBody';
    const tbody = document.getElementById(tbodyId);
    
    const rowIndex = slotId - 1;
    
    // 计算列索引
    let colIndex;
    if (isWeekday) {
        // 周一到周五：前两列是时段和时间，然后是5天的按钮
        colIndex = dayId + 2;
    } else {
        // 周末：前两列是时段和时间，然后是2天的按钮
        // dayId 5对应周六（第3列），dayId 6对应周日（第4列）
        colIndex = (dayId - 5) + 2;
    }
    
    const td = tbody.children[rowIndex].children[colIndex];
    const btn = td.querySelector('button');

    if (isBusy(slotId, dayId)) {
        btn.className = 'slot-btn busy';
        btn.textContent = '☑ 有课';
    } else {
        btn.className = 'slot-btn free';
        btn.textContent = '☐ 空课';
    }
}

// 更新统计
function updateStats() {
    let count = 0;
    days.forEach(day => {
        const daySlots = getTimeSlotsForDay(day.id);
        daySlots.forEach(slot => {
            const key = `${day.id}_${slot.id}`;
            if (!busySlots[key]) {
                count++;
            }
        });
    });
    document.getElementById('freeSlotCount').textContent = count;
}

// 全选有课
function setAllBusy() {
    days.forEach(day => {
        const daySlots = getTimeSlotsForDay(day.id);
        daySlots.forEach(slot => {
            busySlots[`${day.id}_${slot.id}`] = true;
            updateButton(slot.id, day.id);
        });
    });
    updateStats();
    alert('✅ 已设置所有时段为有课');
}

// 全选空课
function setAllFree() {
    days.forEach(day => {
        const daySlots = getTimeSlotsForDay(day.id);
        daySlots.forEach(slot => {
            busySlots[`${day.id}_${slot.id}`] = false;
            updateButton(slot.id, day.id);
        });
    });
    updateStats();
    alert('✅ 已设置所有时段为空课');
}

// 获取学生信息
function getStudentInfo() {
    return {
        name: document.getElementById('studentName').value.trim(),
        grade: document.getElementById('studentGrade').value
    };
}

// 计算空课数量
function getFreeSlotCount() {
    let count = 0;
    days.forEach(day => {
        const daySlots = getTimeSlotsForDay(day.id);
        daySlots.forEach(slot => {
            const key = `${day.id}_${slot.id}`;
            if (!busySlots[key]) {
                count++;
            }
        });
    });
    return count;
}

// 导出数据
function exportData() {
    const studentInfo = getStudentInfo();

    // 验证基本信息
    if (!studentInfo.name || !studentInfo.grade) {
        alert('❌ 请填写完整的基本信息');
        return;
    }

    // 验证空课时间
    if (getFreeSlotCount() === 0) {
        alert('❌ 请至少选择一个空课时间');
        return;
    }

    // 构建数据
    const data = {
        version: '1.0',
        generatedAt: new Date().toISOString(),
        student: studentInfo,
        freeTimeSlots: {}
    };

    // 转换时间段数据
    days.forEach(day => {
        const daySlots = getTimeSlotsForDay(day.id);
        daySlots.forEach(slot => {
            const slotId = `day${day.id}_slot${slot.id}`;
            const key = `${day.id}_${slot.id}`;
            data.freeTimeSlots[slotId] = {
                available: !busySlots[key]
            };
        });
    });

    // 生成JSON文件
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${studentInfo.name}.json`;
    link.click();
    URL.revokeObjectURL(url);

    alert('✅ 导出成功！');
}

// 导入数据
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            // 验证数据格式
            if (!data.student || !data.freeTimeSlots) {
                alert('❌ 数据格式错误');
                return;
            }

            // 恢复学生信息
            document.getElementById('studentName').value = data.student.name || '';
            document.getElementById('studentGrade').value = data.student.grade || '';

            // 恢复空课时间
            busySlots = {};
            days.forEach(day => {
                const daySlots = getTimeSlotsForDay(day.id);
                daySlots.forEach(slot => {
                    const slotId = `day${day.id}_slot${slot.id}`;
                    const key = `${day.id}_${slot.id}`;
                    if (data.freeTimeSlots[slotId]) {
                        busySlots[key] = !data.freeTimeSlots[slotId].available;
                    }
                    updateButton(slot.id, day.id);
                });
            });

            updateStats();
            alert('✅ 导入成功！');
        } catch (error) {
            alert('❌ 导入失败：' + error.message);
        }
    };
    reader.readAsText(file);

    // 清空input，允许重复导入同一文件
    event.target.value = '';
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    initTable();
    updateStats();
});

// 导出空课表为PNG图片
function exportScheduleToPng() {
    const weekdayTable = document.getElementById('weekdayTable');
    const weekendTable = document.getElementById('weekendTable');
    
    if (!weekdayTable || !weekendTable) {
        alert('❌ 无法找到空课表，请刷新页面重试');
        return;
    }

    alert('ℹ️ 正在生成图片，请稍候...');

    // 创建一个临时容器来合并两个表格
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '-9999px';
    tempContainer.style.top = '0';
    tempContainer.style.backgroundColor = '#ffffff';
    tempContainer.style.padding = '20px';
    tempContainer.style.width = weekdayTable.offsetWidth + 'px';
    
    // 添加标题
    const title = document.createElement('div');
    title.style.textAlign = 'center';
    title.style.fontSize = '24px';
    title.style.fontWeight = 'bold';
    title.style.marginBottom = '20px';
    title.style.color = '#333';
    title.textContent = '空课时间表 - ' + (document.getElementById('studentName').value || '未填写姓名');
    tempContainer.appendChild(title);

    // 添加学生信息
    const infoDiv = document.createElement('div');
    infoDiv.style.marginBottom = '20px';
    infoDiv.style.fontSize = '16px';
    infoDiv.style.color = '#666';
    infoDiv.innerHTML = `姓名：${document.getElementById('studentName').value || '未填写'} | 年级：${document.getElementById('studentGrade').value || '未填写'}`;
    tempContainer.appendChild(infoDiv);

    // 临时取消contenteditable
    const wasEditableWeekday = weekdayTable.getAttribute('contenteditable');
    const wasEditableWeekend = weekendTable.getAttribute('contenteditable');
    if (wasEditableWeekday) weekdayTable.setAttribute('contenteditable', 'false');
    if (wasEditableWeekend) weekendTable.setAttribute('contenteditable', 'false');

    // 克隆表格到临时容器
    const weekdayClone = weekdayTable.cloneNode(true);
    const weekendClone = weekendTable.cloneNode(true);
    
    // 为克隆的表格添加样式
    weekdayClone.style.marginBottom = '30px';
    weekendClone.style.marginBottom = '10px';
    
    tempContainer.appendChild(weekdayClone);
    tempContainer.appendChild(weekendClone);
    
    document.body.appendChild(tempContainer);

    // 使用html2canvas将内容转换为canvas
    html2canvas(tempContainer, {
        scale: 3, // 高清导出，3倍缩放
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        width: tempContainer.offsetWidth,
        height: tempContainer.offsetHeight
    }).then(canvas => {
        // 恢复contenteditable
        if (wasEditableWeekday) weekdayTable.setAttribute('contenteditable', 'true');
        if (wasEditableWeekend) weekendTable.setAttribute('contenteditable', 'true');

        // 移除临时容器
        document.body.removeChild(tempContainer);

        // 创建下载链接
        const link = document.createElement('a');
        const fileName = '空课表_' + (document.getElementById('studentName').value || '未命名') + '_' + new Date().toISOString().slice(0,10) + '.png';
        link.download = fileName;
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();

        alert('✅ 空课表PNG导出成功！');
    }).catch(error => {
        // 恢复contenteditable
        if (wasEditableWeekday) weekdayTable.setAttribute('contenteditable', 'true');
        if (wasEditableWeekend) weekendTable.setAttribute('contenteditable', 'true');

        // 移除临时容器
        if (document.body.contains(tempContainer)) {
            document.body.removeChild(tempContainer);
        }

        console.error('导出PNG失败:', error);
        alert('❌ 导出PNG失败：' + error.message);
    });
}