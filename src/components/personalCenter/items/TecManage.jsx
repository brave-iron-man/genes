import React, { Component, Fragment } from "react";
import {
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Icon,
  Tooltip,
  Popconfirm
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import { IconFontSymbol } from "../../common/IconFontComponent";
import AddNotes from "../../common/AddNotes";
import ProjectManageFiles from "../../common/ProjectManageFiles";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPatch
} from "../../../request/request";
import FilterComponent from "../../common/FilterComponent";
import { colorStatus } from "../../../utils/utils";
import { history } from "../../../App";
import api from "../../../fetch/manageApi";
// import ExportJsonExcel from "js-export-excel";
// 状态
const status = state => {
  let result;
  if (state === "待拷贝") {
    result = {
      class: "waiting",
      alias: "waiting"
    };
  } else if (state === "拷贝失败") {
    result = {
      class: "fail-color",
      alias: "failed"
    };
  } else if (state === "拷贝中") {
    result = {
      class: "ongoing",
      alias: "ongoing"
    };
  } else if (state === "拷贝成功") {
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
  // {
  //   title: "预览目录",
  //   dataIndex: "preview_dir"
  // },
  {
    title: "数据状态",
    dataIndex: "data_status"
  },
  {
    title: "拷贝开始时间",
    dataIndex: "copy_start_time"
  },
  {
    title: "拷贝结束时间",
    dataIndex: "copy_end_time"
  },
  {
    title: "文件大小",
    dataIndex: "file_size"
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

export default class TecMange extends Component {
  state = {
    noteVisible: false,
    tablevisible: false,
    contract_id: "",
    iproject_id: "",
    // tableAlert: false,
    textarea: "",
    audit_id: "",
    select_id: "",
    selectedRowKeys: [], //keys
    pageSize: 10, //每页10
    page: 1, //第几页
    total: 0, //总数
    checked: false, //删除
    loading: false, //加载
    data: [] //表格数据
  };

  componentDidMount() {
    this.supportList();
    // var option = {};
    // option.fileName = "excel";
    // option.datas = [
    //   {
    //     sheetData: [
    //       { one: "一行一列", two: "一行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" },
    //       { one: "二行一列", two: "二行二列" }
    //     ],
    //     sheetName: "sheet",
    //     sheetFilter: ["two", "one"],
    //     sheetHeader: ["第一列", "第二列"]
    //   }
    // ];

    // var toExcel = new ExportJsonExcel(option); //new
    // toExcel.saveExcel(); //保存
  }

  dataFn = res => {
    let arr = [];
    res.results.length &&
      res.results.forEach((item, index) => {
        arr.push({
          key: item.project_id,
          project_id: (
            <span
              className="plot-project-id"
              onClick={() => {
                if (item.data_state !== "拷贝成功") {
                  message.warning("数据拷贝成功后，才可以进行结果预览！");
                  return;
                } else {
                  this.rowCell(item);
                }
              }}
            >
              {item.project_id}
            </span>
          ),
          contract_no: item.contract_id,
          opening_num: item.iproject_id,
          product_type: item.product_class,
          project_name: item.project_name,
          user: item.project_user,
          email: item.email,
          tec_support: item.tech_support,
          create_time: item.project_createtime,
          audit_time: item.check_time ? item.check_time : "--",
          upload_dir: item.upload_dir ? item.upload_dir : "--",
          preview_dir: item.preview_dir ? item.preview_dir : "--",
          data_status: item.data_state ? item.data_state : "--",
          copy_start_time: item.copy_start_time ? item.copy_start_time : "--",
          copy_end_time: item.copy_end_time ? item.copy_end_time : "--",
          file_size: item.file_size ? item.file_size : "--",
          audit_status: (
            <span className={`${colorStatus(item.check_state).class}`}>
              <Icon
                type={colorStatus(item.check_state).icon}
                style={{ marginRight: 2 }}
              />
              {item.check_state}
            </span>
          ),
          operation_note: item.operator_note ? item.operator_note : "--",
          technical_note: item.tech_note ? item.tech_note : "--",
          operate: (
            <span>
              <Tooltip placement="top" title="选择文件">
                <a
                  onClick={() => {
                    if (
                      item.data_state === "拷贝成功" ||
                      item.data_state === "拷贝中"
                    )
                      return;
                    // if ( item.check_state === "通过") return;
                    this.setState({
                      // tableAlert: true,
                      tablevisible: true,
                      contract_id: item.contract_id,
                      iproject_id: item.iproject_id,
                      select_id: item.project_id
                    });
                  }}
                  style={{
                    verticalAlign: -1,
                    cursor:
                      item.data_state === "拷贝成功" ||
                      item.data_state === "拷贝中"
                        ? "not-allowed"
                        : "pointer"
                    // item.check_state === "通过" ? "not-allowed" : "pointer"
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
                disabled={item.check_state === "通过" ? true : false}
                onCancel={() => {
                  this.setState({
                    noteVisible: true,
                    audit_id: item.project_id,
                    textarea: item.tech_note
                  });
                }}
                onConfirm={() => {
                  if (item.data_state !== "拷贝成功") {
                    message.warning("数据拷贝成功才可以审核通过！");
                    return;
                  }
                  this.setState({
                    noteVisible: false
                  });
                  this.checkState({
                    passornot: 1,
                    project_id: item.project_id
                  });
                }}
              >
                <Tooltip placement="top" title="审核">
                  <a
                    style={{
                      cursor:
                        item.check_state === "通过" ? "not-allowed" : "pointer"
                    }}
                  >
                    <IconFontSymbol icon="icon-stamp" />
                  </a>
                </Tooltip>
              </Popconfirm>
            </span>
          )
        });
      });
    this.setState({
      data: arr,
      loading: false,
      total: res.count
    });
  };

  // 获取列表
  supportList = () => {
    this.setState({
      loading: true
    });
    handleFetchGet(api.support_list)
      .then(res => {
        this.dataFn(res.data);
      })
      .catch(err => {});
  };

  // 分页、排序
  // tecChange = (pagination, filters, sorter) => {
  //   this.supportList({
  //     page: pagination.current,
  //     pageSize: pagination.pageSize
  //   });
  // }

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

  // 通过、不通过
  checkState = params => {
    handleFetchPost(api.check_state, {
      ...params
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.supportList();
        } else {
          message.error("审核失败，请重新尝试！");
        }
      })
      .catch(err => {});
  };

  // 不通过弹框
  noteModal = obj => {
    this.setState({
      noteVisible: false
    });
    if (obj.textarea) {
      this.checkState({
        passornot: 0,
        tech_note: obj.textarea,
        project_id: this.state.audit_id
      });
    }
  };

  supportFile = path => {
    handleFetchPost(api.support_file, {
      file_path: path,
      project_id: this.state.select_id
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.supportList();
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {});
  };
  // 选择文件
  tableModal = obj => {
    this.setState({
      tablevisible: false
    });
    if (obj.file_path) {
      this.supportFile(obj.file_path);
    }
  };

  // 去详情页
  rowCell = (val, index) => {
    history.push({
      pathname: "/backend/itemWrap/drawProjectWrap/projectDetail",
      state: {
        type: "technique",
        status: val.data_state,
        project_id: val.project_id,
        project_state: status(val.data_state).alias
      }
    });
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
          {/* <div style={{ margin: 30 }}>
            <FilterComponent />
          </div> */}
          <ConfigProvider locale={locale}>
            <Table
              rowClassName={() => "editable-row"}
              scroll={{ x: "100%" }}
              // rowSelection={rowSelection}
              columns={columns}
              dataSource={this.state.data}
              loading={this.state.loading}
              // onChange={this.tecChange}
              pagination={{
                total: this.state.total,
                // showSizeChanger: true,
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
          {/* <div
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
          </div> */}
        </div>
        {this.state.noteVisible ? (
          <AddNotes
            {...{
              // visible: this.state.noteVisible,
              hideModal: this.noteModal,
              textarea: this.state.textarea
            }}
          />
        ) : (
          ""
        )}

        {this.state.tablevisible ? (
          <ProjectManageFiles
            {...{
              contract_id: this.state.contract_id,
              iproject_id: this.state.iproject_id,
              // visible: this.state.tablevisible,
              hideModal: this.tableModal
            }}
          />
        ) : (
          ""
        )}
      </Fragment>
    );
  }
}
