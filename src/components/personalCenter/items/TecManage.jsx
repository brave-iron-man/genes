import React, { Component, Fragment } from "react";
import {
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Icon,
  Tooltip,
  Popconfirm,
  Modal,
  Input
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import { IconFontSymbol } from "../../common/IconFontComponent";
import AddNotes from "../../common/AddNotes";
import ProjectManageFiles from "../../common/ProjectManageFiles";
import { handleFetchGet, handleFetchPatch } from "../../../request/request";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
const { TextArea } = Input;
const colorStatus = params => {
  let obj = {};
  if (params === "success") {
    obj = {
      class: "project-success",
      icon: "check-circle"
    };
  } else if (params === "going") {
    obj = {
      class: "project-going",
      icon: ""
    };
  } else if (params === "wait") {
    obj = {
      class: "project-wait",
      icon: "clock-circle"
    };
  } else {
    obj = {
      class: "project-fail",
      icon: "close-circle"
    };
  }
  return obj;
};
const columns = [
  {
    title: "项目编号",
    dataIndex: "project_id",
    fixed: "left"
    // sorter: true
  },
  {
    title: "合同编号",
    dataIndex: "contract_no"
    // sorter: true,
  },
  {
    title: "开题单号",
    dataIndex: "opening_num"
    // sorter: true,
  },
  {
    title: "产品类型",
    dataIndex: "product_type"
    // sorter: true
  },
  {
    title: "项目名称",
    dataIndex: "project_name"
  },
  {
    title: "用户名",
    dataIndex: "user"
  },
  {
    title: "邮箱",
    dataIndex: "email"
  },
  {
    title: "技术支持",
    dataIndex: "tec_support"
  },
  {
    title: "创建时间",
    dataIndex: "create_time"
  },
  {
    title: "审核时间",
    dataIndex: "audit_time"
  },
  {
    title: "上传目录",
    dataIndex: "upload_dir"
  },
  {
    title: "预览目录",
    dataIndex: "preview_dir"
  },
  {
    title: "数据状态",
    dataIndex: "data_status"
  },
  {
    title: "审核状态",
    dataIndex: "audit_status"
  },
  {
    title: "运营备注",
    dataIndex: "operation_note"
  },
  {
    title: "技术备注",
    dataIndex: "technical_note"
  },
  {
    title: "操作",
    dataIndex: "operate",
    fixed: "right"
  }
];

export default class ProjectManage extends Component {
  state = {
    noteVisible: false,
    tablevisible: false,
    textarea: "",
    selectedRowKeys: [], //keys
    pageSize: 10, //每页10
    page: 1, //第几页
    total: 0, //总数
    checked: false, //删除
    loading: false, //加载
    data: [
      {
        key: 0,
        project_id: "项目编号",
        contract_no: "合同编号",
        opening_num: "开题单号",
        product_type: "产品类型",
        project_name: "项目名称",
        user: "用户名",
        email: "邮箱",
        tec_support: "技术支持",
        create_time: "创建时间",
        audit_time: "审核时间",
        upload_dir: "上传目录",
        preview_dir: "预览目录",
        data_status: "数据状态",
        audit_status: (
          <span className={`${colorStatus("success").class}`}>
            <Icon type={colorStatus("success").icon} />
            审核状态
          </span>
        ),
        operation_note: "运营备注",
        technical_note: "技术备注",
        operate: (
          <span>
            <Tooltip placement="top" title="选择文件">
              <a
                onClick={() => {
                  this.setState({
                    tablevisible: true
                  });
                }}
              >
                <IconFontSymbol icon="icon-select_file" />
              </a>
            </Tooltip>
            <span className="vertical">|</span>
            <Popconfirm
              placement="top"
              title="是否通过审核？"
              okText="通过"
              cancelText="不通过"
              onCancel={() => {
                this.setState({
                  noteVisible: true
                });
              }}
              onConfirm={() => {
                this.setState({
                  noteVisible: false
                });
              }}
            >
              <Tooltip placement="top" title="审核">
                <a>
                  <IconFontSymbol icon="icon-stamp" />
                </a>
              </Tooltip>
            </Popconfirm>
          </span>
        )
      }
    ], //表格数据
    order: "", //排序
    filed: "", //哪个字段排序
    nodata: false //无数据状态
  };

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

  auditCancel = () => {
    this.setState({
      noteVisible: true
    });
  };
  auditConfirm = () => {
    this.setState({
      noteVisible: false
    });
  };
  noteModal = () => {
    this.setState({
      noteVisible: false
    });
  };
  tableModal = () => {
    this.setState({
      tablevisible: false
    });
  };
  textareaChange = e => {
    if (e.target.value.length <= 50) {
      this.setState({
        textarea: e.target.value
      });
    }
  };

  render() {
    // 设置rowSelection
    const rowSelection = {
      onChange: this.onSelectChange,
      selectedRowKeys: this.state.selectedRowKeys
    };
    return (
      <Fragment>
        <div
          className="content"
          style={{
            position: "absolute",
            width: "100%",
            height: "auto",
            marginBottom: 30
          }}
        >
          <ConfigProvider locale={locale}>
            <Table
              rowClassName={() => "editable-row"}
              scroll={{ x: "100%" }}
              rowSelection={rowSelection}
              columns={columns}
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
          </div>
        </div>
        <AddNotes
          {...{
            visible: this.state.noteVisible,
            hideModal: this.noteModal,
            textarea: ""
          }}
        />
        <ProjectManageFiles
          {...{
            visible: this.state.tablevisible,
            hideModal: this.tableModal
          }}
        />
      </Fragment>
    );
  }
}
