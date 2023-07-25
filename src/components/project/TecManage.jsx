import React, { Component, Fragment } from "react";
import {
  Table,
  ConfigProvider,
  message,
  Icon,
  Tooltip,
  Popconfirm,
  Checkbox
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import ExportJsonExcel from "js-export-excel";
import { IconFontSymbol } from "../common/IconFontComponent";
import AddNotes from "../common/AddNotes";
import ProjectManageFiles from "../common/ProjectManageFiles";
import { EditEmailComponent } from "./../common/plotCommon/PlotComponent";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPostJson
} from "../../request/request";
import FilterComponent from "../common/FilterComponent";
import { colorStatus } from "../../utils/utils";
import { history } from "../../App";
import api from "../../fetch/manageApi";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import "../../style/itemWrapCommon";
import "../../style/analyseProject";
const bread = ["项目管理", "云分析"];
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
const dataStatus = state => {
  let color;
  if (state === "待拷贝") {
    color = "#FF9E5C";
  } else if (state === "拷贝失败") {
    color = "#F05E55";
  } else if (state === "拷贝中") {
    color = "#53A9FF";
  } else if (state === "拷贝成功") {
    color = "#18D181";
  } else {
    color = "inherit";
  }
  return color;
};

const releaseState = {
  释放成功: "success-color",
  待释放: "waiting-deep",
  释放中: "ongoing",
  释放失败: "fail-color"
};
const columns = [
  {
    title: "项目编号",
    dataIndex: "project_id",
    fixed: "left",
    width: 210,
    sorter: true
  },
  {
    title: "合同编号",
    dataIndex: "contract_id",
    width: 170,
    sorter: true
  },
  {
    title: "开题单号",
    dataIndex: "iproject_id",
    width: 170,
    sorter: true
  },
  {
    width: 240,
    title: "产品类型",
    dataIndex: "product_class"
  },
  {
    width: 200,
    title: "项目名称",
    dataIndex: "project_name"
  },
  {
    width: 100,
    title: "客户姓名",
    dataIndex: "full_name"
  },
  {
    width: 200,
    title: "销售邮箱",
    dataIndex: "sales_mail"
  },
  {
    width: 150,
    title: "用户名",
    dataIndex: "project_user"
  },
  {
    width: 230,
    title: "邮箱",
    dataIndex: "email"
  },
  {
    width: 230,
    title: "客户单位",
    dataIndex: "user_company"
  },
  {
    width: 150,
    title: "技术支持",
    dataIndex: "tech_support",
    sorter: true
  },
  {
    width: 180,
    title: "创建时间",
    dataIndex: "project_createtime",
    sorter: true
  },
  {
    width: 180,
    title: "审核时间",
    dataIndex: "check_time",
    sorter: true
  },
  {
    width: 380,
    title: "上传目录",
    dataIndex: "upload_dir"
  },
  {
    width: 110,
    title: "数据状态",
    dataIndex: "data_state",
    sorter: true
  },
  {
    width: 180,
    title: "拷贝开始时间",
    dataIndex: "copy_start_time"
  },
  {
    width: 180,
    title: "拷贝结束时间",
    dataIndex: "copy_end_time"
  },
  {
    width: 120,
    title: "文件大小",
    dataIndex: "file_size"
  },
  {
    width: 120,
    title: "审核状态",
    dataIndex: "check_state",
    sorter: true
  },
  {
    width: 100,
    title: "释放状态",
    dataIndex: "release_state"
  },
  {
    width: 200,
    title: "运营备注",
    dataIndex: "operator_note"
  },
  {
    width: 200,
    title: "技术备注",
    dataIndex: "tech_note"
  },
  {
    width: 120,
    title: "操作",
    dataIndex: "operate",
    fixed: "right"
  }
];
// 选择框内容
const selectArr = [
  {
    id: "project_id",
    name: "项目编号"
  },
  {
    id: "contract_id",
    name: "合同编号"
  },
  {
    id: "iproject_id",
    name: "开题单号"
  },
  {
    id: "tech_support",
    name: "技术支持"
  },
  {
    id: "data_state",
    name: "数据状态"
  },
  {
    id: "check_state",
    name: "审核状态"
  }
];
// check列表
const plainOptions = [
  "项目编号",
  "合同编号",
  "开题单号",
  "产品类型",
  "项目名称",
  "客户姓名",
  "销售邮箱",
  "用户名",
  "邮箱",
  "客户单位",
  "技术支持",
  "创建时间",
  "审核时间",
  "上传目录",
  "数据状态",
  "拷贝开始时间",
  "拷贝结束时间",
  "文件大小",
  "审核状态",
  "释放状态",
  "运营备注",
  "技术备注"
];

const editTitleObj = {
  full_name: "客户姓名",
  sales_mail: "销售邮箱",
  email: "修改邮箱",
  user_company: "修改客户单位",
  tech_note: "修改技术备注"
};

const editInputObj = {
  full_name: "input",
  sales_mail: "input",
  email: "input",
  user_company: "input",
  tech_note: "textarea"
};

// 导出数据转换
const transformExcel = params => {
  if (!params || (params && !params.length)) return;
  let option = {};
  let date = new Date();
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();
  option.fileName = `项目信息表_${year}-${month}-${day}`;
  option.datas = [
    {
      sheetData: [...params],
      sheetName: "sheet",
      sheetFilter: [
        "project_id",
        "contract_id",
        "iproject_id",
        "product_class",
        "project_name",
        "full_name",
        "sales_mail",
        "project_user",
        "email",
        "user_company",
        "tech_support",
        "project_createtime",
        "check_time",
        "upload_dir",
        "data_state",
        "copy_start_time",
        "copy_end_time",
        "file_size",
        "check_state",
        "release_state",
        "operator_note",
        "tech_note"
      ],
      sheetHeader: [...plainOptions]
    }
  ];

  let toExcel = new ExportJsonExcel(option); //new
  toExcel.saveExcel(); //保存
};
export default class TecMange extends Component {
  state = {
    noteVisible: false,
    tablevisible: false,
    contract_id: "",
    iproject_id: "",
    product_class: "",
    textarea: "",
    audit_id: "",
    select_id: "",
    selectedRowKeys: [], //keys
    total: 0, //总数
    checked: false, //删除
    loading: false, //加载
    data: [], //表格数据
    copyData: [],
    columns: [...JSON.parse(JSON.stringify(columns))],
    exportSelect: [],
    checkAll: false,
    indeterminate: false,
    checkedList: [],
    fields: "iproject_id",
    content: "",
    range: [],
    page: 1,
    page_size: 10,
    order_regulation: "",
    order_fileds: "",
    searchBtn: false,
    tableHeight: 300,

    editType: "",
    projectInfo: {},
    emailVisible: false
  };
  timer = null;

  componentDidMount() {
    this.supportList({
      page: 1,
      page_size: 10
    });
    this.setState({
      tableHeight: window.screen.height - 490
    });
  }
  componentWillUnmount() {
    clearTimeout(this.timer);
  }

  dataFn = res => {
    let arr = [];
    let isSupply = false;
    let columns = JSON.parse(JSON.stringify(this.state.columns));
    if (res.results.length > 0) {
      res.results.forEach(item => {
        if (item.is_supply) {
          isSupply = true;
        }
        let obj =
          item.data_state !== "拷贝成功"
            ? {}
            : {
                href: `/project/projectList/detail/${
                  item.product_class === "微生物群落多样性组成谱分析"
                    ? "technique"
                    : item.product_class === "真核有参转录组分析"
                    ? "tec_transcriptome"
                    : item.product_class === "单细胞浏览器"
                    ? "tec_scAnalysis"
                    : item.product_class === "微生物宏基因组分析"
                    ? "tec_metagenome"
                    : item.product_class === "微生物宏转录组分析"
                    ? "tec_macrotrans"
                    : item.product_class === "非靶向代谢组分析"
                    ? "tec_untargeted"
                    : "tec_bsaAnalysis"
                }/${item.project_id}`
              };
        arr.push({
          key: item.project_id,
          project_id: (
            <a
              {...obj}
              className="plot-project-id"
              onClick={() => {
                if (item.data_state !== "拷贝成功") {
                  message.warning("数据拷贝成功后，才可以进行结果预览！");
                  return;
                }
              }}
            >
              {item.project_id}
              <img
                className={`${item.is_supply ? "" : " hide"}`}
                src={require("./../../image/svgFile/replenish.svg")}
                style={{ width: 40, marginLeft: 5 }}
              />
            </a>
          ),
          contract_id: item.contract_id,
          iproject_id: item.iproject_id,
          product_class: item.product_class,
          project_name: item.project_name,
          full_name: (
            <span>
              {item.full_name}
              <Icon
                type="edit"
                onClick={() => this.editEmail(true, item, "full_name")}
                className={`technical-manage-email ${
                  item.is_supply ? "" : " hide"
                }`}
              />
            </span>
          ),
          sales_mail: (
            <span>
              {item.sales_mail}
              <Icon
                type="edit"
                onClick={() => this.editEmail(true, item, "sales_mail")}
                className={`technical-manage-email ${
                  item.is_supply ? "" : " hide"
                }`}
              />
            </span>
          ),
          project_user: item.project_user,
          email: (
            <span>
              {item.email}
              <Icon
                type="edit"
                onClick={() => this.editEmail(true, item, "email")}
                className={`technical-manage-email ${
                  item.is_supply ? "" : " hide"
                }`}
              />
            </span>
          ),
          user_company: (
            <span>
              {item.user_company}
              <Icon
                type="edit"
                onClick={() => this.editEmail(true, item, "user_company")}
                className="technical-manage-email"
              />
            </span>
          ),
          tech_support: item.tech_support,
          project_createtime: item.project_createtime,
          check_time: item.check_time ? item.check_time : "--",
          upload_dir: item.upload_dir ? item.upload_dir : "--",
          preview_dir: item.preview_dir ? item.preview_dir : "--",
          data_state: (
            <span style={{ color: dataStatus(item.data_state) }}>
              {item.data_state ? item.data_state : "--"}
            </span>
          ),
          copy_start_time: item.copy_start_time ? item.copy_start_time : "--",
          copy_end_time: item.copy_end_time ? item.copy_end_time : "--",
          file_size: item.file_size ? item.file_size : "--",
          check_state: (
            <span className={`${colorStatus(item.check_state).class}`}>
              <Icon
                type={colorStatus(item.check_state).icon}
                style={{ marginRight: 2 }}
              />
              {item.check_state}
            </span>
          ),
          release_state: (
            <span className={`${releaseState[item.release_state]}`}>
              {item.release_state}
            </span>
          ),
          operator_note: item.operator_note ? item.operator_note : "--",
          tech_note: (
            <span>
              {item.tech_note ? item.tech_note : "--"}
              <Icon
                type="edit"
                onClick={() => this.editEmail(true, item, "tech_note")}
                className={`technical-manage-email ${
                  item.is_supply ? "" : " hide"
                }`}
              />
            </span>
          ),
          operate: (
            <span>
              <Tooltip placement="top" title="选择文件">
                <a
                  onClick={() => {
                    if (item.release_state === "释放成功") return;
                    this.setState({
                      tablevisible: true,
                      product_class: item.product_class,
                      contract_id: item.contract_id,
                      iproject_id: item.iproject_id,
                      select_id: item.project_id
                    });
                  }}
                  style={{
                    verticalAlign: -1,
                    cursor:
                      item.release_state === "释放成功"
                        ? "not-allowed"
                        : "pointer"
                  }}
                >
                  <IconFontSymbol icon="icon-f_new" />
                </a>
              </Tooltip>
              <span className="vertical" style={{ margin: "0 10px" }}>
                |
              </span>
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
              <span
                className={`vertical ${item.is_supply ? "" : " hide"}`}
                style={{ margin: "0 10px" }}
              >
                |
              </span>
              <Popconfirm
                placement="top"
                title="确定要释放吗？"
                okText="确定"
                cancelText="取消"
                disabled={
                  item.is_supply &&
                  item.check_state === "通过" &&
                  (item.release_state === "待释放" ||
                    item.release_state === "释放失败")
                    ? false
                    : true
                }
                onConfirm={() => {
                  this.release({
                    project_id: item.project_id,
                    username: item.project_user
                  });
                }}
              >
                <Tooltip placement="top" title="释放项目">
                  <img
                    src={require("./../../image/svgFile/is_supply.svg")}
                    style={{ width: 13 }}
                    alt="is_supply.svg"
                    className={`${item.is_supply ? "" : " hide"} ${
                      item.check_state === "通过" &&
                      (item.release_state === "待释放" ||
                        item.release_state === "释放失败")
                        ? "release-active"
                        : "release"
                    }`}
                  />
                </Tooltip>
              </Popconfirm>
            </span>
          )
        });
      });
      columns[columns.length - 1].width = isSupply ? 120 : 84;
      columns[0].width = isSupply ? 260 : 210;

      this.setState({
        columns,
        data: arr,
        copyData: arr,
        checked: false,
        loading: false,
        total: res.count
      });
    }
  };

  // 邮箱编辑
  editEmail = (visible, value, type, subType) => {
    let {
      searchBtn,
      content,
      range,
      page,
      page_size,
      order_fileds,
      order_regulation,
      editType
    } = this.state;
    let obj = {};
    if (!subType) {
      obj.projectInfo = value;
    }
    this.setState({
      ...obj,
      editType: type,
      emailVisible: visible
    });

    if ((subType === "cancel" && !visible) || visible) return;
    let requestObj = { [editType]: value };
    handleFetchPostJson(api.update, {
      ...requestObj,
      username: this.state.projectInfo.project_user,
      project_id: this.state.projectInfo.project_id
    }).then(({ data }) => {
      if (data.code === 2000) {
        let params = searchBtn
          ? {
              content,
              range
            }
          : {};

        this.supportList({
          ...params,
          page,
          page_size,
          order_fileds,
          order_regulation
        });
      } else {
        message.error(data.message);
      }
    });
  };

  // 导出全部
  exportAll = () => {
    this.supportList({
      page: 1,
      type: "excel",
      range: this.state.range,
      content: this.state.content,
      page_size: this.state.total
    });
  };

  // 选择导出
  exportSelect = () => {
    if (!this.state.checked) return;
    let arr = [...JSON.parse(JSON.stringify(this.state.exportSelect))];
    arr = arr.filter(
      item => this.state.selectedRowKeys.indexOf(item.project_id) !== -1
    );
    transformExcel(arr);
  };

  // 全选checkbox
  onCheckAllChange = e => {
    this.setState({
      indeterminate: false,
      checkAll: e.target.checked,
      checkedList: e.target.checked ? plainOptions : [],
      columns: e.target.checked
        ? [...JSON.parse(JSON.stringify(columns))]
        : [
            {
              title: "操作",
              dataIndex: "operate",
              fixed: "right"
            }
          ],
      data: e.target.checked ? this.state.copyData : []
    });
  };

  // 单个选择checkBox
  everyChange = checkedList => {
    let arr = [];
    arr = columns.filter(item => checkedList.indexOf(item.title) !== -1);
    arr.push({
      title: "操作",
      dataIndex: "operate",
      fixed: "right"
    });
    this.setState({
      columns: checkedList.length
        ? arr
        : [
            {
              title: "操作",
              dataIndex: "operate",
              fixed: "right"
            }
          ],
      data: checkedList.length ? this.state.copyData : [],
      checkedList: checkedList,
      checkAll: checkedList.length === plainOptions.length,
      indeterminate:
        !!checkedList.length && checkedList.length < plainOptions.length
    });
  };

  // 选择select
  selectChange = value => {
    this.setState({
      fields: value
    });
  };

  // 搜索按钮
  inputSearch = () => {
    this.supportList({
      order_regulation: this.state.order_regulation,
      order_fileds: this.state.order_fileds,
      range: this.state.range,
      content: this.state.content,
      page: this.state.page,
      page_size: this.state.page_size
    });
    this.setState({
      searchBtn: true
    });
  };

  // 搜索
  searchChange = e => {
    let value = e.target.value.replace(/\s/g, "");
    if (value.length > 32) return;
    this.setState({
      update: true,
      content: value,
      searchBtn: false
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update && !value.length) {
        this.supportList({
          page: 1,
          page_size: 10,
          range: this.state.range
        });
        this.setState({
          page: 1,
          page_size: 10,
          searchBtn: true
        });
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 时间选择
  rangeChange = (dates, dateStrings) => {
    let searchBtn = false;
    if (!dateStrings[0]) {
      this.supportList({
        page: this.state.page,
        page_size: this.state.page_size,
        content: this.state.content
      });
      searchBtn = true;
    }
    this.setState({
      range: dateStrings,
      searchBtn
    });
  };

  // 获取列表
  supportList = obj => {
    let {
      type,
      range,
      content,
      page,
      page_size,
      order_regulation,
      order_fileds
    } = obj;
    let query = "";
    this.setState({
      loading: type ? false : true
    });
    if (page) {
      query += `page=${page}&page_size=${page_size}`;
    }
    if (range && range[0]) {
      query += `&start_time=${range[0]}&end_time=${range[1]}`;
    }
    if (content) {
      query += `&content=${content}&fields=${this.state.fields}`;
    }
    if (order_regulation) {
      query += `&order_regulation=${order_regulation}&order_fileds=${order_fileds}`;
    }
    handleFetchGet(`${api.sup_search}?${query}`)
      .then(res => {
        if (type) {
          if (res.data && res.data.results && res.data.results.length) {
            transformExcel(res.data.results);
          } else {
            message.error("暂无数据！");
          }
        } else {
          this.setState({
            checkedList: res.data.results.length ? [...plainOptions] : [],
            checkAll: res.data.results.length ? true : false,
            exportSelect: res.data.results
          });
          this.dataFn(res.data);
        }
      })
      .catch(() => {
        this.setState({
          loading: false
        });
      });
  };

  // 分页、排序
  tecChange = (pagination, filters, sorter) => {
    let obj = {
      page: pagination.current,
      page_size: pagination.pageSize,
      order_regulation: sorter.order
        ? sorter.order === "ascend"
          ? "asc"
          : "desc"
        : "",
      order_fileds: sorter.field ? sorter.field : ""
    };
    this.setState({
      ...obj,
      columns: [...JSON.parse(JSON.stringify(columns))]
    });
    let params = this.state.searchBtn
      ? {
          content: this.state.content,
          range: this.state.range
        }
      : {};
    this.supportList({
      ...obj,
      ...params
    });
  };

  // selectedRowKeys
  onSelectChange = selectedRowKeys => {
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
    }).then(res => {
      if (res.data.code === 2000) {
        let params = this.state.searchBtn
          ? {
              range: this.state.range,
              content: this.state.content,
              order_fileds: this.state.order_fileds,
              order_regulation: this.state.order_regulation
            }
          : {};
        this.supportList({
          ...params,
          page: this.state.page,
          page_size: this.state.page_size
        });
      } else {
        message.error("审核失败，请重新尝试！");
      }
    });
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
    }).then(res => {
      if (res.data.code === 2000) {
        let params = this.state.searchBtn
          ? {
              range: this.state.range,
              content: this.state.content,
              order_fileds: this.state.order_fileds,
              order_regulation: this.state.order_regulation
            }
          : {};
        this.supportList({
          ...params,
          page: this.state.page,
          page_size: this.state.page_size
        });
      } else {
        message.error(res.data.message);
      }
    });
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
  rowCell = val => {
    history.push({
      pathname: "/project/projectList/detail",
      state: {
        type:
          val.product_class === "微生物群落多样性组成谱分析"
            ? "technique"
            : item.product_class === "真核有参转录组分析"
            ? "tec_transcriptome"
            : item.product_class === "单细胞浏览器"
            ? "tec_scAnalysis"
            : item.product_class === "微生物宏基因组分析"
            ? "tec_metagenome"
            : item.product_class === "微生物宏转录组分析"
            ? "tec_macrotrans"
            : item.product_class === "非靶向代谢组分析"
            ? "tec_untargeted"
            : "tec_bsaAnalysis",
        status: val.data_state,
        project_id: val.project_id,
        project_state: status(val.data_state).alias
      }
    });
  };

  // 释放
  release = obj => {
    handleFetchPost(api.release, {
      ...obj
    }).then(res => {
      if (res.data.code === 2000) {
        let params = this.state.searchBtn
          ? {
              range: this.state.range,
              content: this.state.content,
              order_fileds: this.state.order_fileds,
              order_regulation: this.state.order_regulation
            }
          : {};
        this.supportList({
          ...params,
          page: this.state.page,
          page_size: this.state.page_size
        });
      } else {
        message.error(res.data.message);
      }
    });
  };
  render() {
    // 设置rowSelection
    const rowSelection = {
      onChange: this.onSelectChange,
      selectedRowKeys: this.state.selectedRowKeys
    };
    let {
      contract_id,
      iproject_id,
      product_class,
      tableHeight,
      projectInfo,
      emailVisible,
      editType
    } = this.state;
    return (
      <div className="analyse-project item-wrap-common" style={{ padding: 0 }}>
        <div
          style={{
            margin: "0 30px",
            padding: "15px 0",
            borderBottom: "1px solid rgba(0, 0, 0, 0.1)"
          }}
        >
          <BreadcrumbOwn breadcrumb={bread} />
        </div>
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
            <div
              style={{
                margin: 30,
                display: "flex"
              }}
            >
              <FilterComponent
                {...{
                  exportAll: this.exportAll,
                  plainOptions: plainOptions,
                  indeterminate: this.state.indeterminate,
                  onCheckAllChange: this.onCheckAllChange,
                  checkAll: this.state.checkAll,
                  checkedList: this.state.checkedList,
                  everyChange: this.everyChange,
                  selectArr: selectArr,
                  selectChange: this.selectChange,
                  inputSearch: this.inputSearch,
                  searchChange: this.searchChange,
                  rangeChange: this.rangeChange,
                  search: this.state.content,
                  range: this.state.range,
                  select: this.state.fields,
                  columnsCheckbox: true
                }}
              />
            </div>
            <ConfigProvider locale={locale}>
              <Table
                rowClassName={() => "editable-row"}
                scroll={{ x: 3524, y: tableHeight }}
                rowSelection={rowSelection}
                columns={this.state.columns}
                dataSource={this.state.data}
                loading={this.state.loading}
                onChange={this.tecChange}
                pagination={{
                  current: this.state.page,
                  total: this.state.total,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: total => {
                    return (
                      "共有 " +
                      total +
                      " 条，每页 " +
                      this.state.page_size +
                      " 条"
                    );
                  }
                }}
                style={{
                  paddingLeft: 30,
                  paddingRight: 30,
                  background: "#fff"
                }}
                className="manage-table manage-table-technique"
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
                  this.state.data.length !==
                    this.state.selectedRowKeys.length &&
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
                onClick={this.exportSelect}
              >
                选择导出
              </div>
            </div>
          </div>
          {this.state.noteVisible ? (
            <AddNotes
              {...{
                hideModal: this.noteModal,
                textarea: this.state.textarea
              }}
            />
          ) : null}
          {this.state.tablevisible ? (
            <ProjectManageFiles
              {...{
                contract_id: contract_id,
                iproject_id: iproject_id,
                product_class: product_class,
                hideModal: this.tableModal,
                project_id: this.state.select_id
              }}
            />
          ) : null}
        </Fragment>
        <EditEmailComponent
          type={editInputObj[editType]}
          inputType={editType}
          value={projectInfo[editType]}
          visible={emailVisible}
          callback={this.editEmail}
          title={editTitleObj[editType]}
        />
      </div>
    );
  }
}
