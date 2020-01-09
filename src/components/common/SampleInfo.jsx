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
  Upload,
  Tooltip
} from "antd";
import axios from "axios";
import api from "../../fetch/fetch";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPostJson
} from "../../request/request";
import { sampleRe, storageFn, baseUrlJson } from "../../utils/utils";
import "../../style/sampleInfo";

// 表格数据格式转换
const data = data => {
  let dataArr = [];
  data.forEach((item, index) => {
    dataArr.push({
      key: index.toString(),
      R1: item.R1,
      R2: item.R2,
      No: item.num,
      LibID: item.lib_name,
      SampleID: item.sample_name
    });
  });
  return dataArr;
};

const EditableContext = React.createContext();
const EditableRow = ({ form, index, ...props }) => (
  <EditableContext.Provider value={form}>
    <tr {...props} />
  </EditableContext.Provider>
);
const EditableFormRow = Form.create()(EditableRow);
class SampleInfo extends Component {
  form = {};
  state = {
    url: "",
    count: 0, // 记录下载次数，没有下载过是不可点击上传文件
    selectKey: [], // 选中的元素key
    editingKey: "", // 编辑的元素
    dataSource: [],
    len: false // 记录数组的删除变化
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

  async componentDidMount() {
    this.setState({
      originData: [...this.props.data],
      dataSource: [...data(this.props.data)]
    });
  }

  // 数据转换
  dataTransform = () => {
    const source = [...this.state.dataSource];
    const data = [...this.state.originData];
    return {
      source,
      data
    };
  };
  // 下载
  download = type => {
    if (!this.state.dataSource.length) {
      message.warning("暂无数据！");
    } else {
      this.seqTsvlink(type);
    }
  };
  // 保存、下载接口
  seqTsvlink = type => {
    handleFetchPost(api.seq_tsvlink, {
      seq_data_path: this.props.path,
      seq_json_data: JSON.stringify(this.state.originData)
    })
      .then(res => {
        if (!res.data.code) {
          if (type === "download") {
            this.setState(state => ({
              count: ++state.count
            }));
            location.href = res.data.tsv_link;
          } else {
            message.success("保存成功！");
          }
        } else {
          if (type === "download") {
            message.error("下载失败！");
          } else {
            message.error("保存失败！");
          }
        }
      })
      .catch(err => {});
  };

  // 判读是否可编辑
  isEditing = record => {
    return record.key === this.state.editingKey ? "editable" : "";
  };

  // 编辑
  toggleEdit = record => {
    this.setState({
      len: true,
      editingKey: record.key
    });
  };

  // 单个删除
  handleDelete = key => {
    let { data, source } = this.dataTransform();
    const index = source.findIndex(item => key === item.key);
    data.splice(index, 1);
    source.splice(index, 1);
    this.setState(state => ({
      len: true,
      editingKey: "",
      selectKey: state.selectKey.filter(item => item !== key),
      originData: data,
      dataSource: source
    }));
  };

  // 单个或多个删除
  delete = () => {
    if (!this.state.dataSource.length) return;
    let { data, source } = this.dataTransform();
    for (let i = 0; i < this.state.selectKey.length; i++) {
      source.forEach((item, index) => {
        if (item.key == this.state.selectKey[i]) {
          source.splice(index, 1);
          data.splice(index, 1);
        }
      });
    }
    this.setState(state => ({
      len: true,
      editingKey: state.selectKey.includes(state.editingKey)
        ? ""
        : state.editingKey,
      selectKey: [],
      originData: data,
      dataSource: source
    }));
  };

  // 保存
  handleSave = e => {
    if (!this.state.editingKey && this.state.len) {
      this.setState({
        len: false
      });
      this.seqTsvlink();
    } else if (this.state.editingKey) {
      let { data, source } = this.dataTransform();
      const index = source.findIndex(
        item => this.state.editingKey === item.key
      );
      const item = source[index];
      const originItem = data[index];
      this.form[this.state.editingKey].validateFields((error, values) => {
        if (error) {
          return;
        }
        let newVal = { ...item, ...values };
        let newOriginVal = {
          ...originItem,
          ...{ sample_name: values.SampleID }
        };
        source.splice(index, 1, {
          ...newVal
        });
        data.splice(index, 1, {
          ...newOriginVal
        });

        this.setState(
          {
            len: false,
            editingKey: "",
            originData: data,
            dataSource: source
          },
          () => {
            this.seqTsvlink();
          }
        );
      });
    }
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
    const { children, dataIndex, record, title, editing } = props;
    this.form[record.key] = form;
    return editing ? (
      <Form.Item style={{ margin: 0 }}>
        {form.getFieldDecorator(dataIndex, {
          rules: [
            {
              required: true,
              validator: (rule, value, callback) => {
                let { key } = record;
                let same = false;
                let data = [...this.state.dataSource];
                const index = data.findIndex(item => key === item.key);
                data.splice(index, 1);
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

  // 上传前
  beforeUpload = file => {
    if (!file.name.endsWith(".tsv")) {
      message.error("请上传tsv格式文件！");
      return false;
    } else if (file.size / 1024 / 1024 > 2) {
      message.error("上传的文件不能大于2M！");
      return false;
    }
  };
  // 文件变化
  onChange = file => {
    if (file.file.status === "done") {
      this.uploadSeqtsv(file.file.originFileObj);
    }
  };

  // 上传文件接口
  uploadSeqtsv = file => {
    let forData = new FormData();
    forData.append("seq_tsv_file", file);
    forData.append("seq_data_path", this.props.path);
    axios({
      method: "POST",
      headers: { Authorization: "Bearer " + storageFn("token") },
      data: forData,
      url: baseUrlJson[process.env.NODE_ENV] + api.upload_seqtsv
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            dataSource: [...data(res.data.res_list)]
          });
          message.success("上传成功！");
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {});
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
    // 本地文件上传
    const uploadProps = {
      showUploadList: false,
      accept: ".tsv",
      beforeUpload: file => {
        if (!file.name.endsWith(".tsv")) {
          message.error("请上传tsv格式文件！");
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          message.error("上传的文件不能大于2M！");
          return false;
        }
      },
      onError(err) {},
      customRequest: ({
        action,
        data,
        file,
        filename,
        headers,
        onError,
        onProgress,
        onSuccess,
        withCredentials
      }) => {
        const formData = new FormData();
        formData.append("seq_tsv_file", file);
        formData.append("seq_data_path", this.props.path);
        handleFetchPostJson(api.upload_seqtsv, formData)
          .then(res => {
            if (res.data.code === 2000) {
              this.setState({
                dataSource: [...data(res.data.res_list)]
              });
              message.success("上传成功！");
            } else {
              message.error(res.data.message);
            }
          })
          .catch(onError);
      }
    };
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
              <Upload
                // accept=".tsv"
                // showUploadList={false}
                // action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
                // beforeUpload={this.beforeUpload}
                // onChange={this.onChange}
                {...uploadProps}
                disabled={this.state.count ? false : true}
                className={`${this.state.count ? "cursor" : ""}`}
              >
                <Tooltip
                  placement="top"
                  title={
                    this.state.count ? (
                      ""
                    ) : (
                      <div style={{ fontSize: 12 }}>
                        <div>请先下载后再上传</div>
                        <div>且目前支持tsv文件</div>
                      </div>
                    )
                  }
                >
                  <Icon type="to-top" className="si-c-header-icon-item1" />
                </Tooltip>
              </Upload>
              <Tooltip
                placement="top"
                title={<div style={{ fontSize: 12 }}>下载全部数据</div>}
              >
                <Icon
                  onClick={() => this.download("download")}
                  type="vertical-align-bottom"
                  className="si-c-header-icon-item2"
                />
              </Tooltip>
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
                  this.state.len ? " sic-footer-right-save" : ""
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
