import React, { useState, useCallback } from "react";
import { Modal, Table, Breadcrumb } from "antd";
import { fileType } from "../../utils/utils";
const columns = [
  {
    title: "文件名称",
    dataIndex: "name"
  },
  {
    title: "大小",
    dataIndex: "size"
  },
  {
    title: "日期",
    dataIndex: "date"
  }
];
const dataSource = [
  {
    key: 0,
    name: (
      <span
        onClick={e => {
          e.stopPropagation();
        }}
      >
        <span className="file"></span>
        <span className="name">文件名称</span>
      </span>
    ),
    size: "2M",
    date: "2020-01-20"
  }
];
const AddNotes = props => {
  return (
    <Modal
      title="添加备注"
      visible={true}
      visible={props.visible}
      onOk={props.hideModal}
      onCancel={props.hideModal}
      okText="确认"
      cancelText="取消"
      maskClosable={false}
      centered={true}
      className="select-file-modal"
    >
      <Breadcrumb className="breadcrumb" separator=">">
        <Breadcrumb.Item key="0" className="breadcrumb-hover">
          home
        </Breadcrumb.Item>
        <Breadcrumb.Item key="1">home</Breadcrumb.Item>
      </Breadcrumb>
      <div className="sf-modal-table">
        <Table
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          onRow={record => {
            return {
              onClick: event => {
                console.log(11);
              }
            };
          }}
        />
      </div>
    </Modal>
  );
};
export default AddNotes;
