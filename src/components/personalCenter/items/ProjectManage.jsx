import React, { Component } from "react";
import {
  Input,
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Form,
  Tooltip
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import { CopyToClipboard } from "react-copy-to-clipboard";
import { handleFetchGet, handleFetchPatch } from "../../../request/request";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import "../../../style/itemWrapCommon";
import "../../../style/analyseProject";
// 排序参数
const sorterObj = {
  ascend: "asc",
  descend: "desc",
  project_id: "analysis_project_id",
  project_createtime: "analysis_project_createtime"
};
// 状态
const status = state => {
  let result;
  if (state === "待运行") {
    result = {
      class: "waiting",
      alias: "waiting"
    };
  } else if (state === "失败") {
    result = {
      class: "fail-color",
      alias: "failed"
    };
  } else if (state === "运行中") {
    result = {
      class: "ongoing",
      alias: "ongoing"
    };
  } else if (state === "完成") {
    result = {
      class: "",
      alias: "successed"
    };
  }
  return result;
};

const columns = [
  {
    title: "项目编号",
    dataIndex: "project_id",
    fixed: "left"
    // sorter: true
  },
  {
    title: "项目名称",
    dataIndex: "project_name"
  },
  {
    title: "应用名称",
    dataIndex: "apply_name"
    // sorter: true,
  },
  {
    title: "合同编号",
    dataIndex: "contract_no",
    // sorter: true,
    editable: true
  },
  {
    title: "开题单号",
    dataIndex: "opening_num",
    editable: true
    // sorter: true,
  },
  {
    title: "释放时间",
    dataIndex: "release_time"
    // sorter: true
  },
  {
    title: "状态",
    dataIndex: "project_state"
  },
  {
    title: "上传路径",
    dataIndex: "upload_path"
  },
  {
    title: "释放目录",
    dataIndex: "release_dir"
  },
  {
    title: "备份目录",
    dataIndex: "backup_dir"
  },
  {
    title: "创建人",
    dataIndex: "creator"
  },
  {
    title: "操作",
    dataIndex: "operation",
    fixed: "right"
  }
];
const EditableContext = React.createContext();
const EditableRow = ({ form, index, ...props }) => (
  <EditableContext.Provider value={form}>
    <tr {...props} />
  </EditableContext.Provider>
);

const EditableFormRow = Form.create()(EditableRow);
class EditableCell extends React.Component {
  state = {
    editing: false
  };

  toggleEdit = () => {
    const editing = !this.state.editing;
    this.setState({ editing }, () => {
      if (editing) {
        this.input.focus();
      }
    });
  };

  save = e => {
    const { record, handleSave } = this.props;
    this.form.validateFields((error, values) => {
      if (error && error[e.currentTarget.id]) {
        return;
      }
      this.toggleEdit();
      handleSave({ ...record, ...values });
    });
  };

  renderCell = form => {
    this.form = form;
    const { children, dataIndex, record, title } = this.props;
    const { editing } = this.state;
    return editing ? (
      <Form.Item style={{ margin: 0 }}>
        {form.getFieldDecorator(dataIndex, {
          rules: [
            {
              required: true,
              message: `${title} is required.`
            }
          ],
          initialValue: record[dataIndex]
        })(
          <Input
            ref={node => (this.input = node)}
            onPressEnter={this.save}
            onBlur={this.save}
          />
        )}
      </Form.Item>
    ) : (
      <div
        className="editable-cell-value-wrap"
        style={{ paddingRight: 24 }}
        onClick={this.toggleEdit}
      >
        {children}
      </div>
    );
  };

  render() {
    const {
      editable,
      dataIndex,
      title,
      record,
      index,
      handleSave,
      children,
      ...restProps
    } = this.props;
    return (
      <td {...restProps}>
        {editable ? (
          <EditableContext.Consumer>{this.renderCell}</EditableContext.Consumer>
        ) : (
          children
        )}
      </td>
    );
  }
}
export default class ProjectManage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRowKeys: [], //keys
      pageSize: 10, //每页10
      page: 1, //第几页
      total: 0, //总数
      checked: false, //删除
      loading: false, //加载
      data: [
        {
          key: 0,
          project_id: "项目编号项目编号",
          project_name: <div className="ellipsis">项目名称项目名称</div>,
          apply_name: <div className="ellipsis">应用名称应用名称</div>,
          contract_no: "合同编号合同编号",
          opening_num: "开题单号开题单号",
          release_time: "释放时间释放时间",
          project_state: "状态",
          upload_path: (
            <CopyToClipboard
              text={"上传路径上传路径"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">上传路径上传路径</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          release_dir: (
            <CopyToClipboard
              text={"释放目录释放目录"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">释放目录释放目录</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          backup_dir: (
            <CopyToClipboard
              text={"备份目录备份目录"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">备份目录备份目录</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          creator: "创建人",
          operation: <a>释放</a>
        },
        {
          key: 1,
          project_id: "项目编号",
          project_name: <div className="ellipsis">项目名称</div>,
          apply_name: <div className="ellipsis">应用名称</div>,
          contract_no: "合同编号",
          opening_num: "开题单号",
          release_time: "释放时间",
          project_state: "状态",
          upload_path: (
            <CopyToClipboard
              text={"上传路径"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">上传路径</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          release_dir: (
            <CopyToClipboard
              text={"释放目录"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">释放目录</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          backup_dir: (
            <CopyToClipboard
              text={"备份目录"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">备份目录</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          creator: "创建人",
          operation: <a>释放</a>
        },
        {
          key: 2,
          project_id: "项目编号",
          project_name: <div className="ellipsis">项目名称</div>,
          apply_name: <div className="ellipsis">应用名称</div>,
          contract_no: "合同编号",
          opening_num: "开题单号",
          release_time: "释放时间",
          project_state: "状态",
          upload_path: (
            <CopyToClipboard
              text={"上传路径"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">上传路径</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          release_dir: (
            <CopyToClipboard
              text={"释放目录"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">释放目录</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          backup_dir: (
            <CopyToClipboard
              text={"备份目录"}
              onCopy={() => message.success("复制成功！")}
            >
              <Tooltip placement="top" title={"点击可复制"}>
                <span className="copy">备份目录</span>
              </Tooltip>
            </CopyToClipboard>
          ),
          creator: "创建人",
          operation: <a>释放</a>
        }
      ], //表格数据
      order: "", //排序
      filed: "", //哪个字段排序
      nodata: false //无数据状态
    };
  }

  componentDidMount() {}

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows) => {
    this.setState({
      selectedRowKeys: selectedRowKeys,
      checked: selectedRowKeys.length ? true : false
    });
  };

  // 选中checkbox
  checkedFn = e => {
    this.setState({
      checked: e.target.checked,
      selectedRowKeys: e.target.checked
        ? this.state.data.map(item => item.key)
        : []
    });
  };

  // 删除项目
  delete = () => {
    if (!this.state.selectedRowKeys.length) return;
    this.setState({
      loading: true
    });
  };
  handleSave = row => {
    const newData = [...this.state.data];
    const index = newData.findIndex(item => row.key === item.key);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row
    });
    this.setState({ data: newData });
  };
  // 单元格事件
  rowCell = (val, index) => {
    console.log(11);
    // history.push({
    //   pathname: "/backend/itemWrap/drawProjectWrap/projectDetail",
    //   state: {
    //     type: "analysis",
    //     project_id: val.analysis_project_id,
    //     dataSource: val.analysis_project_datasource,
    //     project_state: status(val.analysis_project_state).alias,
    //     img: val.analysis_project_class.applysis_apply_pngpath
    //   }
    // });
  };

  render() {
    // 设置rowSelection
    const rowSelection = {
      onChange: this.onSelectChange,
      selectedRowKeys: this.state.selectedRowKeys
    };
    const components = {
      body: {
        row: EditableFormRow,
        cell: EditableCell
      }
    };
    const newColumns = columns.map(col => {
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
          handleSave: this.handleSave
        })
      };
    });
    return (
      <div
        className="analyse-project item-wrap-common"
        // style={{ minHeight: 500 }}
        style={{ padding: 0 }}
      >
        <div className="top" style={{ margin: "30px 30px 0 30px" }}>
          <div className="title">
            <span className="title-item1">项目中心</span>
            <span className="title-item2">/</span>
            <span className="title-item3">项目管理</span>
          </div>
          <div className="search">
            <img
              src={require("../../../image/search_icon.png")}
              className="search-item1"
              alt=""
            />
            <Input className="search-item2" />
            <div className="search-item3">搜索</div>
          </div>
        </div>
        <div
          className="content"
          style={{
            position: "absolute",
            width: "100%",
            height: "auto",
            marginBottom: 30
            // width: "calc(100% - 60px)",
            // paddingBottom: "66%",
            // paddingBottom: 690,
            // paddingLeft: 30,
            // paddingRight: 30,
            // marginBottom: 30,
            // background: "#fff"
          }}
        >
          <ConfigProvider locale={locale}>
            <Table
              rowClassName={() => "editable-row"}
              scroll={{ x: "100%" }}
              components={components}
              rowSelection={rowSelection}
              columns={newColumns}
              dataSource={this.state.data}
              loading={this.state.loading}
              pagination={{
                total: this.state.total,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => {
                  return "共有 " + total + " 条，每页 " + range[1] + " 条";
                }
              }}
              style={{
                paddingLeft: 30,
                paddingRight: 30,
                // marginBottom: 30,
                background: "#fff"
              }}
              className="manage-table"
              // className={`${this.state.data.length ? " show" : " hide"}`}
            />
          </ConfigProvider>
          <div
            style={{ paddingLeft: 27 }}
            className={`delete${
              this.state.data.length ? " show-flex" : " hide"
            }`}
          >
            <Checkbox
              className="delete-item1"
              indeterminate={
                this.state.data.length !== this.state.selectedRowKeys.length &&
                this.state.selectedRowKeys.length !== 0
              }
              checked={
                this.state.data.length === this.state.selectedRowKeys.length
              }
              onChange={this.checkedFn}
            />
            <div
              className={`delete-item2${
                this.state.checked
                  ? " delete-item2--acitve"
                  : " delete-item2--gray"
              }`}
              onClick={this.delete}
            >
              删除
            </div>
            <div className="delete-item2 delete-item3 linear-gradient-btn-hover">
              添加项目
            </div>
          </div>
        </div>
      </div>
    );
  }
}
