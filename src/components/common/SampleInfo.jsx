import React, { Component } from "react";
import {
  Modal,
  Icon,
  Checkbox,
  Input,
  Table,
  Popconfirm,
  Form,
  message,
  Upload
} from "antd";
import { sampleRe } from "../../utils/utils";
import "../../style/sampleInfo";
const EditableContext = React.createContext();
const EditableRow = ({ form, index, ...props }) => (
  <EditableContext.Provider value={form}>
    <tr {...props} />
  </EditableContext.Provider>
);
const EditableFormRow = Form.create()(EditableRow);
class SampleInfo extends Component {
  state = {
    selectKey: [], // 选中的元素key
    editingKey: "", // 编辑的元素
    dataSource: [
      {
        key: "0",
        No: "Edward King 0",
        SampleID: "32",
        LibID: "London, Park Lane no. 0",
        R1: "12",
        R2: "12"
      },
      {
        key: "1",
        No: "Edward King 0",
        SampleID: "32",
        LibID: "London, Park Lane no. 0",
        R1: "12",
        R2: "12"
      }
    ]
  };
  columns = [
    {
      title: "No",
      dataIndex: "No"
    },
    {
      title: "SampleID",
      dataIndex: "SampleID",
      editable: true
    },
    {
      title: "LibID",
      dataIndex: "LibID"
    },
    {
      title: "R1",
      dataIndex: "R1"
    },
    {
      title: "R2",
      dataIndex: "R2"
    },
    {
      title: "Edit",
      dataIndex: "Edit",
      render: (text, record) => {
        return this.state.dataSource.length >= 1 ? (
          <span>
            <a onClick={() => this.toggleEdit(record)}>
              <Icon type="edit" className="sample-info-edit" />
            </a>
            <Popconfirm
              title="确定要删除吗？"
              cancelText="取消"
              okText="确定"
              onConfirm={() => this.handleDelete(record.key)}
            >
              <a>
                <Icon type="delete" className="sample-info-delete" />
              </a>
            </Popconfirm>
          </span>
        ) : null;
      }
    }
  ];

  // 判读是否可编辑
  isEditing = record => {
    return record.key === this.state.editingKey ? "editable" : "";
  };

  // 编辑
  toggleEdit = record => {
    this.setState({
      editingKey: record.key
    });
  };

  // 单个删除
  handleDelete = key => {
    const dataSource = [...this.state.dataSource];
    this.setState({
      selectKey: [],
      dataSource: dataSource.filter(item => item.key !== key)
    });
  };

  // 单个或多个删除
  delete = () => {
    if (!this.state.dataSource.length) return;
    let data = [...this.state.dataSource];
    for (let i = 0; i < this.state.selectKey.length; i++) {
      data.forEach((item, index) => {
        if (data[index].key == this.state.selectKey[i]) {
          data.splice(index, 1);
        }
      });
    }
    this.setState({
      editingKey: "",
      selectKey: [],
      dataSource: data
    });
  };

  // 保存
  handleSave = e => {
    if (!this.state.editingKey) return;
    const newData = [...this.state.dataSource];
    const index = newData.findIndex(item => this.state.editingKey === item.key);
    const item = newData[index];
    this.form.validateFields((error, values) => {
      if (error) {
        return;
      }
      let newVal = { ...item, ...values };
      newData.splice(index, 1, {
        ...newVal
      });
      this.setState({
        editingKey: "",
        dataSource: newData
      });
    });
  };
  // 取消
  handleCancel = () => {
    this.setState({
      editingKey: ""
    });
  };

  // 生成input或children
  renderCell = (form, props) => {
    // console.log(form);
    // console.log(props);
    this.form = form;
    const { children, dataIndex, record, title, editing } = props;
    return editing ? (
      <Form.Item style={{ margin: 0 }}>
        {form.getFieldDecorator(dataIndex, {
          rules: [
            {
              required: true,
              validator: (rule, value, callback) => {
                let { key } = record;
                let same = false;
                key = Number(key);
                let data = [...this.state.dataSource];
                data.splice(key, 1);
                for (let i = 0; i < data.length; i++) {
                  for (let j in data[i]) {
                    if (data[i][j] === value) {
                      same = true;
                      break;
                    }
                  }
                }
                if (sampleRe.test(value) && value.length <= 12 && !same) {
                  callback();
                } else {
                  callback("");
                }
              },
              message: () => {
                return (
                  <div style={{ fontSize: 12 }}>
                    {/* <div>{title} is required.</div> */}
                    <div>*&nbsp;由字母、数字、下划线</div>
                    <div>*&nbsp;必须以字母开头</div>
                    <div>*&nbsp;同一分组下组名不同</div>
                    <div>*&nbsp;长度不超过12个字符</div>
                  </div>
                );
              }
            }
          ],
          initialValue: record[dataIndex]
        })(<Input ref={node => (this.input = node)} />)}
      </Form.Item>
    ) : (
      <div className="editable-cell-value-wrap">{children}</div>
    );
  };

  // td生成
  tdFn = props => {
    const { editable, children } = props;
    return (
      <td>
        {editable ? (
          <EditableContext.Consumer>
            {form => this.renderCell(form, props)}
          </EditableContext.Consumer>
        ) : (
          children
        )}
      </td>
    );
  };

  // 手动全选
  onCheckAllChange = e => {
    let check = [];
    if (e.target.checked) {
      this.state.dataSource.map(item => {
        check.push(item.key);
      });
    }
    this.setState({
      selectKey: e.target.checked ? check : []
    });
  };

  render() {
    // 显示checkbox
    const rowSelection = {
      onChange: (selectedRowKeys, selectedRows) => {
        // console.log(selectedRowKeys);
        this.setState({
          selectKey: selectedRowKeys
        });
      },
      selectedRowKeys: this.state.selectKey
      // onSelect: (record, selected, selectedRows) => {
      //   console.log(record, selected, selectedRows);
      // },
      // onSelectAll: (selected, selectedRows, changeRows) => {
      //   console.log(selected, selectedRows, changeRows);
      // }
    };
    const { dataSource } = this.state;
    const components = {
      body: {
        row: EditableFormRow,
        cell: this.tdFn
        // cell: EditableCell
      }
    };
    const columns = this.columns.map((col, index) => {
      if (!col.editable) {
        return col;
      }
      return {
        ...col,
        onCell: record => ({
          record,
          editable: col.editable,
          dataIndex: col.dataIndex,
          title: col.title,
          handleSave: this.handleSave,
          editing: this.isEditing(record)
        })
      };
    });
    return (
      <Modal
        title="样品信息"
        visible={this.props.edit}
        onCancel={() => this.props.editFn(false, "editTable")}
        className="sample-info"
        footer={null}
      >
        <div className="sample-info-content">
          {/* 头部 */}
          <div className="si-content-header">
            <div></div>
            <div className="si-c-header-txt">样品对应信息表</div>
            <div className="si-c-header-icon">
              <Upload>
                <Icon type="to-top" className="si-c-header-icon-item1" />
              </Upload>
              <Icon
                type="vertical-align-bottom"
                className="si-c-header-icon-item2"
              />
            </div>
          </div>
          <div className="si-content-section">
            <Table
              components={components}
              rowSelection={rowSelection}
              rowClassName={() => "editable-row"}
              dataSource={dataSource}
              columns={columns}
              pagination={false}
            />
          </div>
          {/* 底部 */}
          <div className="si-content-footer">
            <div className="sic-footer-left">
              <Checkbox
                indeterminate={
                  !this.state.selectKey.length ||
                  this.state.selectKey.length === this.state.dataSource.length
                    ? false
                    : true
                }
                onChange={this.onCheckAllChange}
                checked={
                  this.state.selectKey.length &&
                  this.state.selectKey.length === this.state.dataSource.length
                    ? true
                    : false
                }
              ></Checkbox>
              <div
                className={`sic-footer-left-delete${
                  this.state.selectKey.length ? " sic-footer-left-active" : ""
                }`}
                onClick={this.delete}
              >
                <Icon type="delete" className="sicf-left-delelte-icon" />
                <span className="sicf-left-delelte-txt">删除</span>
              </div>
            </div>
            <div className="sic-footer-right">
              <div
                className={`sic-footer-right-item1${
                  this.state.editingKey ? " sic-footer-right-save" : ""
                }`}
                onClick={this.handleSave}
              >
                保存
              </div>
              <div
                className={`sic-footer-right-item2${
                  this.state.editingKey ? " sic-footer-right-cancel" : ""
                }`}
                onClick={this.handleCancel}
              >
                取消
              </div>
            </div>
          </div>
        </div>
      </Modal>
    );
  }
}
export default SampleInfo;
