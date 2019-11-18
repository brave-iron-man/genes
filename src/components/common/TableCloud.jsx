import React from "react";
import { Table } from "antd";
// 满足文件格式加手形
const cursorFn = (file, record, folder) => {
  if (record.type === "file") {
    return file && file.indexOf(record.suffix) === -1 ? "" : " cursor";
  } else {
    return folder && folder.indexOf(record.name) !== -1 ? " cursor" : "";
  }
};
// 表格数据
const TableCloud = props => {
  return (
    <Table
      pagination={false}
      loading={props.loading}
      columns={props.columns}
      dataSource={props.dataSource}
      rowClassName={record => {
        return record.key === props.active
          ? `row-active${cursorFn(props.selectFiles, record)}`
          : cursorFn(props.selectFiles, record, props.selectFolders);
      }}
      onRow={record => {
        return {
          onClick: () => props.rowFn(record)
        };
      }}
    />
  );
};

export default TableCloud;
