import DataFrame from 'dataframe-js';
import React from 'react';
import { handleFetchPostJson } from '../request/request';
import processApi from '../fetch/processApi';

import { Select } from 'antd';

const { Option } = Select;

const metacharacter = '#';
const reorganizationRe = /[&\|\\\*^%$@\-\s*]/g;

const pagingMethod = (dataSource, current, pageSize) => {
  let dataArr = dataSource.slice(
    current * pageSize - pageSize,
    current * pageSize
  );

  return {
    dataSource: dataArr,
    current: current,
    pageSize: pageSize,
  };
};

const checkBoxChangeMethod = (value, columns, new_columns) => {
  for (let i = 0; i < value.length; i++) {
    for (let j = 0; j < columns.length; j++) {
      if (value[i] === columns[j]['title']) {
        new_columns.push(columns[j]);
      }
    }
  }
  return new_columns;
};

//防抖的方法
const debounce = (func, wait = 300) => {
  let timeout; // 定时器变量
  return function (event) {
    clearTimeout(timeout); // 每次触发时先清除上一次的定时器,然后重新计时
    event.persist && event.persist(); //保留对事件的引用
    //const event = e && {...e}   //深拷贝事件对象
    timeout = setTimeout(() => {
      func(event);
    }, wait); // 指定 xx ms 后触发真正想进行的操作 handler
  };
};

//防抖的方法
const debounceOther = (func, wait = 800) => {
  let timeout; // 定时器变量
  return function () {
    clearTimeout(timeout); // 每次触发时先清除上一次的定时器,然后重新计时
    // event.persist && event.persist(); //保留对事件的引用
    //const event = e && {...e}   //深拷贝事件对象
    timeout = setTimeout(() => {
      func(arguments);
    }, wait); // 指定 xx ms 后触发真正想进行的操作 handler
  };
};

const searchMethod = (dataSource, columns, value, filterData) => {
  let columns_filter = [];
  for (let i = 0; i < columns.length; i++) {
    columns_filter.push(columns[i]['dataIndex']);
  }
  let df = new DataFrame(dataSource, columns_filter);
  df.filter((row) => {
    return (
      row.toArray().reduce((t, c) => {
        return t + c.toString().indexOf(value) + 1;
      }, 0) > 0
    );
  }).map((item) => {
    filterData.push(item.toDict());
  });
};

const dataReorganization = (asvOtuData, isSort) => {
  let columnsData = asvOtuData[0] !== undefined ? asvOtuData[0] : [];
  let columns = [];
  let newData = [];
  let number = [];
  const length = columnsData.length;
  asvOtuData.forEach((item) => {
    number.push(item.length);
  });
  let max = Math.max.apply(null, number);
  columnsData.map((item, index) => {
    if (item === '') {
      columnsData[index] = metacharacter;
    }
  });
  if (max > length) {
    for (let i = 0; i < max; i++) {
      if (columnsData[i] == undefined) {
        columnsData[i] = i;
      }
    }
    columnsData.forEach((item) => {
      let value = item.trim();
      columns.push({
        title:
          Object.prototype.toString.call(item) === '[object Number]'
            ? ''
            : value !== ''
            ? item
            : metacharacter,
        dataIndex:
          Object.prototype.toString.call(item) === '[object Number]'
            ? item
            : value !== ''
            ? item.replace(reorganizationRe, metacharacter)
            : metacharacter,
        align: 'center',
      });
    });
  } else {
    if (isSort === false) {
      columnsData.forEach((item) => {
        let value = item.trim();
        columns.push({
          title: value !== '' ? item : metacharacter,
          dataIndex:
            value !== ''
              ? item.replace(reorganizationRe, metacharacter)
              : metacharacter,
          align: 'center',
        });
      });
    } else {
      columnsData.forEach((item) => {
        let value = item.trim();
        columns.push({
          title: value !== '' ? item : metacharacter,
          dataIndex:
            value !== ''
              ? item.replace(reorganizationRe, metacharacter)
              : metacharacter,
          align: 'center',
          sorter: (a, b) => {
            const name =
              value !== ''
                ? item.replace(reorganizationRe, metacharacter)
                : metacharacter;
            if (a[name] !== undefined && b[name] !== undefined) {
              const condition = Number.isNaN(a[name] - b[name]);
              if (condition) {
                return a[name].toString().localeCompare(b[name].toString());
              } else {
                return a[name] - b[name];
              }
            }
          },
        });
      });
    }
  }

  if (max > length) {
    asvOtuData.slice(1).forEach((item) => {
      let obj = {};
      item.forEach((items, index) => {
        obj[columns[index].dataIndex] = items;
      });
      newData.push(obj);
    });
  } else {
    asvOtuData.slice(1).forEach((item) => {
      let obj = {};
      item.forEach((items, index) => {
        obj[
          columnsData[index].replace(reorganizationRe, metacharacter).trim() !==
          ''
            ? columnsData[index].replace(reorganizationRe, metacharacter)
            : metacharacter
        ] = items;
      });
      newData.push(obj);
    });
  }

  return {
    columns: columns,
    data: newData,
    plainOptions: columnsData,
  };
};

const formatDate = (now) => {
  var year = now.getFullYear();
  var month = now.getMonth() + 1;
  var date = now.getDate();
  var hour = now.getHours();
  var minute = now.getMinutes();
  var second = now.getSeconds();
  return (
    year +
    '-' +
    (month < 10 ? '0' + month : month) +
    '-' +
    (date < 10 ? '0' + date : date) +
    ' ' +
    (hour < 10 ? '0' + hour : hour) +
    ':' +
    (minute < 10 ? '0' + minute : minute) +
    ':' +
    (second < 10 ? '0' + second : second)
  );
};

const splitParams = (str) => {
  if (!str) return;
  let index = str.lastIndexOf('-');
  return str.substr(0, index + 4);
};

const renderOptionMethod = (tableOptions, isSplitParams) => {
  return tableOptions.map((item, index) => {
    if (!isSplitParams) {
      return (
        <Option
          key={index}
          value={item.value || item.value === '' ? item.value : item}
        >
          {item.name ? item.name : item}
        </Option>
      );
    } else {
      return (
        <Option
          key={index}
          value={item.value || item.value === '' ? item.value : item}
        >
          {item.name
            ? item.name === 'origin'
              ? item.name
              : splitParams(item.name)
            : item === 'origin'
            ? item
            : splitParams(item)}
        </Option>
      );
    }
  });
};

const colorRgb = (sColor) => {
  sColor = sColor.toLowerCase();
  //十六进制颜色值的正则表达式
  var reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
  // 如果是16进制颜色
  if (sColor && reg.test(sColor)) {
    if (sColor.length === 4) {
      var sColorNew = '#';
      for (var i = 1; i < 4; i += 1) {
        sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1));
      }
      sColor = sColorNew;
    }
    //处理六位的颜色值
    var sColorChange = [];
    for (var i = 1; i < 7; i += 2) {
      sColorChange.push(parseInt('0x' + sColor.slice(i, i + 2)));
    }
    return 'RGB(' + sColorChange.join(',') + ')';
  }
  return sColor;
};

//删除颜色选择器dom方法
const removeColPickMethod = () => {
  const element = document.querySelectorAll('.colpick_rgbhex');
  if (element.length > 0) {
    for (let item of element) {
      item.remove();
    }
  }
};

const pollMethods = (callBack, code, image_url) => {
  handleFetchPostJson(processApi.pollApi, {
    poll_code: code,
    img_url: image_url,
  }).then((res) => {
    if (res.data.code === 2000) {
      if (res.data.state === 'finish' || res.data.state === null) {
        callBack(res.data);
      }
    } else {
      callBack('error');
    }
  });
};

const dataConversion = (dataSource) => {
  let totalArr = []; //所有的和
  let totalArr_other = []; //除了最后一项占比之和

  for (let i = 0; i < dataSource.length; i++) {
    let total = dataSource[i].reduce((accumulator, curr) => {
      return accumulator + parseFloat(curr);
    }, 0);
    totalArr.push(total);
  }

  for (let i = 0; i < dataSource.length; i++) {
    for (let j = 0; j < dataSource[i].length; j++) {
      dataSource[i][j] = (dataSource[i][j] / totalArr[i]) * 100;
    }
  }
  for (let i = 0; i < dataSource.length; i++) {
    dataSource[i].splice(dataSource[i].length - 1, 1);
  }

  for (let i = 0; i < dataSource.length; i++) {
    let total = dataSource[i].reduce((accumulator, curr) => {
      return accumulator + parseFloat(curr);
    }, 0);
    totalArr_other.push(total);
  }

  for (let i = 0; i < dataSource.length; i++) {
    dataSource[i].push(100 - totalArr_other[i]);
  }
  return dataSource;
};

const dataJsonMethod = (dataJson, grouporder) => {
  let dataArr = dataJson.matrix,
    yLabel = [],
    xLabel = [],
    newArr = [],
    dataSource = [],
    colJSON = dataJson.colJSON,
    rowJSON = dataJson.rowJSON,
    groupArr = dataJson.group;

  for (let i = 0; i < dataArr.length; i++) {
    yLabel.push(dataArr[i][0]);
    for (let j = 0; j < dataArr[i].length; j++) {
      if (i == 0) {
        xLabel.push(dataArr[0][j]);
      }
      let obj = { day: '', hour: '', value: '', id: '' };
      obj.day = dataArr[i][0];
      obj.hour = dataArr[0][j];
      if (i !== 0 && j !== 0) {
        obj.value = dataArr[i][j];
      }
      newArr.push(obj);
    }
  }

  for (let i = 0; i < newArr.length; i++) {
    if (newArr[i].value !== '') {
      newArr[i]['id'] = i;
      dataSource.push(newArr[i]);
    }
  }

  yLabel.splice(0, 1);
  xLabel.splice(0, 1);

  if (colJSON !== null) {
    colJSON.name = colJSON.name.toString();
    dataMethods(colJSON.children ? colJSON.children : []);
  }

  if (rowJSON !== null) {
    rowJSON.name = rowJSON.name.toString();
    dataMethods(rowJSON.children ? rowJSON.children : []);
  }

  function dataMethods(data) {
    for (let i = 0; i < data.length; i++) {
      let item = data[i];
      item.name = item.name.toString();
      if (item.children) {
        dataMethods(item.children);
      }
    }
  }

  const group_backup = [];
  groupArr.forEach((item) => {
    group_backup.push(item.group);
  });

  let uniqueArr;
  if (grouporder) {
    uniqueArr = grouporder;
  } else {
    uniqueArr = [...new Set(group_backup)];
  }

  groupArr.forEach((item) => {
    item['groupIndex'] = uniqueArr.indexOf(item.group);
  });

  return {
    yLabel: yLabel,
    xLabel: xLabel,
    heatMapData: dataSource,
    colJSON: colJSON,
    rowJSON: rowJSON,
    groupArr: groupArr,
    uniqueArr: uniqueArr,
  };
};

const dataStochasticMethod = (dataJson) => {
  let dataArr = dataJson.matrix,
    yLabel = [],
    xLabel = [],
    newArr = [],
    dataSource = [],
    importanceData = dataJson.histogramData;

  for (let i = 0; i < dataArr.length; i++) {
    yLabel.push(dataArr[i][0]);
    for (let j = 0; j < dataArr[i].length; j++) {
      if (i == 0) {
        xLabel.push(dataArr[0][j]);
      }
      let obj = { day: '', hour: '', value: '', id: '' };
      obj.day = dataArr[i][0];
      obj.hour = dataArr[0][j];
      if (i !== 0 && j !== 0) {
        obj.value = dataArr[i][j];
      }
      newArr.push(obj);
    }
  }

  for (let i = 0; i < newArr.length; i++) {
    if (newArr[i].value !== '') {
      newArr[i]['id'] = i;
      dataSource.push(newArr[i]);
    }
  }

  yLabel.splice(0, 1);
  xLabel.splice(0, 1);

  return {
    xLabel: xLabel,
    yLabel: yLabel,
    heatMapData: dataSource,
    importanceData: importanceData,
  };
};

const stripscript = (s) => {
  var pattern = new RegExp(
    "[`~!@#$^&*()=|{}':;',\\[\\].<>/?~！@#￥……&*（）——|{}【】‘；：”“'。，、？% *]"
  );
  var rs = '';
  for (var i = 0; i < s.length; i++) {
    rs = rs + s.substr(i, 1).replace(pattern, '');
  }
  return rs;
};

const stripscript1 = (s) => {
  var pattern = new RegExp(
    "[`~!@#$^&*()=|{}':;',\\[\\].<>/?~！@#￥……&*（）——|{}【】‘；：”“'。，、？% *]"
  );
  var rs = '';
  for (var i = 0; i < s.length; i++) {
    rs = rs + s.substr(i, 1).replace(pattern, 'товарищ');
  }
  return rs;
};

const getGroupMethod = (num1, num2, marginRight, addRight) => {
  let Num = parseFloat(num1 / num2);
  let result = '';
  //整数部分
  let a = Math.floor(Num);
  //余数部分
  let b = parseInt(num1 % num2);
  //返回整数+";"+ 余数
  if (b > 0) {
    result = a + 1;
  } else {
    result = a;
  }
  let arr = [];
  for (let i = 0; i < result; i++) {
    let obj = {};
    obj['all'] = i * num2 + num2;
    obj['marginRight'] = addRight * i + marginRight;
    arr.push(obj);
  }
  return {
    arr: arr,
    group: result,
  };
};

const deepcopy = (arr) => {
  let result,
    type = Object.prototype.toString.call(arr);
  if (type == '[object Array]') {
    result = [];
    arr.forEach((item, index) => {
      let types = Object.prototype.toString.call(item);
      if (types == '[object Array]' || types == '[object Object]') {
        result[index] = deepcopy(item);
      } else {
        result[index] = arr[index];
      }
    });
  }

  if (type == '[object Object]') {
    result = {};
    for (let key in arr) {
      let types = Object.prototype.toString.call(arr[key]);
      if (types == '[object Object]' || types == '[object Array]') {
        result[key] = deepcopy(arr[key]);
      } else {
        result[key] = arr[key];
      }
    }
  }

  return result;
};

const font_list = [
  { name: 'Arial', value: 'Arial' },
  { name: 'Times New Roman', value: 'Times New Roman' },
  { name: 'Calibri', value: 'Calibri' },
  { name: 'verdana', value: 'verdana' },
  { name: '宋体', value: 'SimSun' },
  { name: '仿宋', value: 'FangSong' },
  { name: '楷体', value: 'KaiTi' },
  { name: '黑体', value: 'SimHei' },
];

const font_list_image = [
  { name: 'serif', value: 'serif' },
  { name: 'sans', value: 'sans' },
  { name: 'mono', value: 'mono' },
];

const fontsize_list = [
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
];

const gradualColor = [
  { name: 'autumn', icon: 'icon-autumn' },
  { name: 'cool', icon: 'icon-cool' },
  { name: 'gray', icon: 'icon-gray' },
  { name: 'hot', icon: 'icon-hot1' },
  { name: 'spring', icon: 'icon-spring' },
  { name: 'OrRd', icon: 'icon-OrRd' },
  { name: 'plasma', icon: 'icon-plasma' },
  { name: 'summer', icon: 'icon-summer' },
  { name: 'winter', icon: 'icon-winter' },
  { name: 'bwr', icon: 'icon-bwr1' },
  { name: 'BrBG', icon: 'icon-BrBG' },
  { name: 'coolwarm', icon: 'icon-coolwarm' },
  { name: 'PiYG', icon: 'icon-PiYG' },
  { name: 'Spectral', icon: 'icon-spectral' },
];

const dispersedColor = [
  { name: 'Set1', icon: 'icon-Set1' },
  { name: 'Set2', icon: 'icon-set2' },
  { name: 'tab10', icon: 'icon-tab10' },
  { name: 'tab20', icon: 'icon-tab20' },
  { name: 'brg', icon: 'icon-brg' },
  { name: 'CMRmap', icon: 'icon-CMRmap' },
  { name: 'gist_ncar', icon: 'icon-gist_ncar' },
  { name: 'hsv', icon: 'icon-hsv' },
  { name: 'gnuplot', icon: 'icon-gnuplot' },
  { name: 'jet_r', icon: 'icon-jet' },
  { name: 'rainbow', icon: 'icon-rainbow1' },
  { name: 'terrain', icon: 'icon-terrain' },
  { name: 'turbo', icon: 'icon-turbo1' },
];

const getRepeatColor = (arr, colors) => {
  let arr_length = arr.length;
  let color = [];
  if (Math.floor(arr_length / 50) == 0) {
    color = colors;
  } else {
    color = colors;
    let backup_color = [...colors];
    let number =
      arr_length % 50 > 0
        ? Math.floor(arr_length / 50) + 1
        : Math.floor(arr_length / 50);
    for (let i = 0; i < number - 1; i++) {
      color = color.concat(backup_color);
    }
  }
  return color;
};

const setItem = (key, value) => {
  return sessionStorage.setItem(key, JSON.stringify(value));
};

const getItem = (key) => {
  if (sessionStorage.getItem(key)) {
    return JSON.parse(sessionStorage.getItem(key));
  } else {
    return false;
  }
};

const removeItem = (key) => {
  return sessionStorage.removeItem(key);
};

const getOldMethod = (category_color, old_obj, color_arr, color_name) => {
  let pick_color = '';
  category_color.forEach((item) => {
    if (item.selected) {
      pick_color = item.color;
    }
  });
  // if (!old_obj.pick_color) {
  let column_color = [];
  color_arr.forEach((item) => {
    let obj = {};
    obj.color = item;
    if (pick_color == item) {
      obj.selected = true;
    } else {
      obj.selected = false;
    }
    column_color.push(obj);
  });
  old_obj.category_color = category_color;
  old_obj.pick_color = pick_color;
  old_obj.checkAll = false;
  old_obj.color_name = color_name;
  old_obj.column_color = column_color;
  // }
  return old_obj;
};

const getCategoryMethod = (arr, color_arr, isCor, name) => {
  let category_color = [];
  if (isCor) {
    category_color = [
      { name: 'lower', color: '', selected: true },
      { name: 'middle', color: '', selected: false },
      { name: 'high', color: '', selected: false },
    ];
    category_color.forEach((item, index) => {
      item.color = color_arr[index];
    });
  } else {
    arr.forEach((item, index) => {
      let obj = {};
      if (name) {
        obj['name'] = item[name];
      } else {
        obj['name'] = item;
      }
      obj['color'] = color_arr[index];
      obj['selected'] = index == 0 ? true : false;
      category_color.push(obj);
    });
  }
  return category_color;
};

export {
  pagingMethod,
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  formatDate,
  debounce,
  renderOptionMethod,
  colorRgb,
  removeColPickMethod,
  pollMethods,
  dataConversion,
  dataJsonMethod,
  dataStochasticMethod,
  stripscript,
  getGroupMethod,
  deepcopy,
  debounceOther,
  fontsize_list,
  font_list,
  font_list_image,
  dispersedColor,
  gradualColor,
  stripscript1,
  getRepeatColor,
  setItem,
  getItem,
  removeItem,
  getOldMethod,
  getCategoryMethod,
};
