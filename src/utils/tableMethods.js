import DataFrame from "dataframe-js";

const pagingMethod = function(dataSource, current, pageSize) {
  let dataArr = dataSource.slice(
    current * pageSize - pageSize,
    current * pageSize
  );

  return {
    dataSource: dataArr,
    current: current,
    pageSize: pageSize
  };
};

const checkBoxChangeMethod = function(value, columns, new_columns) {
  for (let i = 0; i < value.length; i++) {
    for (let j = 0; j < columns.length; j++) {
      if (value[i] === columns[j]["title"]) {
        new_columns.push(columns[j]);
      }
    }
  }
  return new_columns;
};

const searchMethod = function(dataSource, columns, value, filterData) {
  let columns_filter = [];
  for (let i = 0; i < columns.length; i++) {
    columns_filter.push(columns[i]["dataIndex"]);
  }
  let df = new DataFrame(dataSource, columns_filter);
  df.filter(row => {
    return (
      row.toArray().reduce((t, c) => {
        return t + c.indexOf(value) + 1;
      }, 0) > 0
    );
  }).map(item => {
    filterData.push(item.toDict());
  });
};

const dataReorganization = asvOtuData => {
  let columnsData = asvOtuData[0];
  let columns = [];
  let newData = [];
  columnsData.forEach(item => {
    columns.push({
      title: item,
      dataIndex:
        item.trim() !== "" ? item.replace(/[&\|\\\*^%$@\-\s*]/g, "") : "####",
      align: "center"
    });
  });

  asvOtuData.slice(1).forEach(item => {
    let obj = {};
    item.forEach((items, index) => {
      obj[
        columnsData[index].replace(/[&\|\\\*^%$@\-\s*]/g, "").trim() !== ""
          ? columnsData[index].replace(/[&\|\\\*^%$@\-\s*]/g, "")
          : "####"
      ] = items;
    });
    newData.push(obj);
  });

  return {
    columns: columns,
    data: newData,
    plainOptions: columnsData
  };
};

function formatDate(now) {
  var year = now.getFullYear();
  var month = now.getMonth() + 1;
  var date = now.getDate();
  var hour = now.getHours();
  var minute = now.getMinutes();
  var second = now.getSeconds();
  return (
    year + "-" + month + "-" + date + " " + hour + ":" + minute + ":" + second
  );
}

export {
  pagingMethod,
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  formatDate
};
