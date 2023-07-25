import React, { Component } from "react";
import {
  Breadcrumb,
  Table,
  message,
  Popconfirm,
  Upload,
  Form,
  Input,
  Icon
} from "antd";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import PreviewInfo from "../common/PreviewInfo";
import { history } from "../../App";
import api from "../../fetch/fetch";
import manageApi from "../../fetch/manageApi";
import processApi from "../../fetch/processApi";
import traApi from "../../fetch/transcriptome";
import bsaApi from "../../fetch/bsaAnalysisApi";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import { IconFont } from "../../components/common/IconFontComponent";
import { folder, fileType, forbidFile } from "../../utils/utils";
import { getToolIconUrl } from "@/utils/commonMethod";
import { direct_obj } from "../analysis/OverView";
import "../../style/projectDetail";

const analysisType = ["inner", "common", "technique"];
const transcriptomeType = [
  "transcriptome",
  "com_transcriptome",
  "tec_transcriptome"
];
const bsaType = ["bsaAnalysis", "com_bsaAnalysis", "tec_bsaAnalysis"];
const scType = ["scAnalysis", "com_scAnalysis", "tec_scAnalysis"];
const metagenomeType = ["metagenome", "com_metagenome", "tec_metagenome"];
const macrotransType = ["macrotrans", "com_macrotrans", "tec_macrotrans"];
const untargetedType = ["untargeted", "com_untargeted", "tec_untargeted"];
const allType = [
  ...analysisType,
  ...transcriptomeType,
  ...bsaType,
  ...scType,
  ...metagenomeType,
  ...untargetedType,
  ...macrotransType
];

//项目信息的接口
const typeApi = {
  MD: manageApi.project_info,
  TR: traApi.project_info,
  BS: bsaApi.project_info,
  SC: "其他 暂时没有接口",
  MG: "index/metagenome/analysis/project_info/",
  MI: "index/untargeted/project_info/",
  MT: "index/metagenome/analysis/project_info/",

  MD_share: processApi.shared_project,
  TR_share: manageApi.shared_trans,
  BS_share: bsaApi.share_project,
  SC_share: "其他 暂时无接口",
  MG_share: "index/metagenome/analysis/share_project/",
  MI_share: "index/untargeted/shared_project/",
  MT_share: "index/metagenome/analysis/share_project/"
};

const image_list = {
  MD: "md_img",
  TR: "tr_img",
  BS: "bsa_img",
  SC: "sc_img",
  MG: "mg_img",
  MI: "mi_img",
  MT: "mt_img"
};

// 满足新建文件夹条件
const newFolder = [
  "technique",
  "tec_transcriptome",
  "tec_bsaAnalysis",
  "tec_scAnalysis",
  "tec_metagenome",
  "tec_untargeted",
  "tec_macrotrans"
];

// 面包屑内容
const breadcrumbType = {
  plot: ["项目概况", "云图汇", "项目详情"],
  analysis: ["项目概况", "云分析", "分析详情"]
};

// 状态转换
const statusInner = state => {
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
// 状态
const statusTec = state => {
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
// 状态
const status = {
  successed: {
    txt: "完成",
    class: "",
    resultClass: "",
    result: "结果查看"
  },
  waiting: {
    txt: "待运行",
    class: " waiting",
    resultClass: "",
    result: "启动分析"
  },
  ongoing: {
    txt: "运行中",
    class: " ongoing",
    resultClass: " center-fail",
    result: "结果查看"
  },
  failed: {
    txt: "失败",
    class: " fail-color",
    resultClass: " center-fail",
    result: "结果查看"
  }
};

// 技术内部项目上传路径
const uploadPathFn = params => {
  if (!params && typeof params === "string") return;
  let path, index, arr;
  if (params.substr(-1) === "/") {
    arr = params.split("/");
    path = arr.slice(0, arr.length - 2).join("/") + "/";
  } else {
    index = params.lastIndexOf("/");
    path = params.substr(0, index + 1);
  }
  return path;
};

const EditableContext = React.createContext();
class EditableCell extends React.Component {
  // 点击edit编辑时是显示输入框还是其他标签
  getInput = () => {
    if (this.props.inputType === "number") {
      return <div>{this.props.children}</div>;
    }
    return (
      <Input
        onClick={e => {
          e.stopPropagation();
        }}
      />
    );
  };

  // input框初始值
  initialValue = (record, arg) => {
    if (typeof arg == "object") {
      return record.value;
    } else {
      return arg;
    }
  };
  //渲染单元格
  renderCell = ({ getFieldDecorator }) => {
    const {
      editing,
      dataIndex,
      title,
      inputType,
      record,
      index,
      children,
      type,
      ...restProps
    } = this.props;
    return (
      <td {...restProps}>
        {editing ? (
          <Form.Item style={{ margin: 0 }}>
            {getFieldDecorator(dataIndex, {
              rules: [
                {
                  required: dataIndex && dataIndex === "fname" ? true : false,
                  message: `请填写${title}!`
                }
              ],
              initialValue: this.initialValue(record, record[dataIndex])
            })(this.getInput())}
          </Form.Item>
        ) : (
          children
        )}
      </td>
    );
  };

  render() {
    return (
      <EditableContext.Consumer>{this.renderCell}</EditableContext.Consumer>
    );
  }
}

class EditableTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 0, //tab切换
      rename: "",
      editingKey: "",
      download: true, // 下载
      loading: false, //加载
      data: [], //表格数据
      argArr: [], //参数
      type: false, //调用接口类型
      fileType: "", //文件类型
      path: "", //文件路径
      preview: false, //预览
      previewPath: "", //预览路径
      uploadPath: "", // 上传路径
      uploadBool: false,
      breadcrumb: [
        {
          fname: "Home",
          path: ""
        }
      ],
      selectedRowKeys: [], // 选中keys
      sample_info_file: "",
      project_state: "failed", // 绘图、云分析状态
      image: "",
      getStatus: "",
      para_data: [],
      para_column: [
        {
          title: "name",
          dataIndex: "name"
        },
        {
          title: "detail",
          dataIndex: "detail",
          render: (text, record) => {
            if (record.other) {
              if (record.detail.methods) {
                return (
                  <div className="render-tip" style={{ width: "100px" }}>
                    <div>{record.detail.methods}</div>
                  </div>
                );
              } else {
                return <span></span>;
              }
            } else {
              return <span>{text}</span>;
            }
          }
        }
      ]
    };
    this.blankType = this.props.match.params.type;
    this.blankProjectId = this.props.match.params.project_id;
    this.columns = [
      {
        title: "文件名称",
        dataIndex: "fname",
        editable: true
      },
      {
        title: "大小",
        dataIndex: "fsize",
        editable: true
      },
      {
        title: "项目分析时间",
        dataIndex: "ftime",
        editable: true
      },
      {
        title: "创建者",
        dataIndex: "user",
        editable: true
      },
      {
        title: "操作",
        dataIndex: "operate",
        render: (text, record) => {
          if (newFolder.indexOf(this.props.match.params.type) === -1) {
            return (
              <span
                onClick={e => {
                  if (record.type === "directory") return;
                  this.downloadfileFn(e, [this.deleteSprit(record.key)]);
                }}
                className={`${record.type === "directory" ? " " : "file-txt"}`}
              >
                {record.type === "directory" ? "--" : "下载"}
              </span>
            );
          }
          const { editingKey } = this.state;
          const editable = this.isEditing(record);
          return (
            <span>
              {editable ? (
                <span>
                  <span
                    onClick={e => {
                      if (record.type === "directory") return;
                      this.downloadfileFn(e, [this.deleteSprit(record.key)]);
                    }}
                    className={`${
                      record.type === "directory" ? " " : "file-txt"
                    }`}
                  >
                    {record.type === "directory" ? "--" : "下载"}
                  </span>
                  <EditableContext.Consumer>
                    {form => (
                      <a
                        onClick={e => {
                          e.stopPropagation();
                          form.validateFields((error, row) => {
                            if (error) {
                              return;
                            }
                            let former_path = record.key;
                            const newData = [...this.state.data];
                            const index = newData.findIndex(
                              item => record.key === item.key
                            );
                            let val = {
                              ...row,
                              path:
                                record.key.substr(
                                  0,
                                  record.key.lastIndexOf("/")
                                ) +
                                "/" +
                                row.fname
                            };
                            if (index === -1) {
                              const item = newData[index];
                              item.key = val.path;
                              item.value = row.fname;
                              item.fname = (
                                <span>
                                  <span
                                    className={`file-style ${
                                      fileType[record.type]
                                        ? fileType[val.suffix]
                                          ? fileType[val.suffix]
                                          : "unknown-icon"
                                        : " unknown-icon"
                                    }`}
                                  ></span>
                                  <span
                                    onClick={e => this.rowCell(e, val, index)}
                                    className="file-txt"
                                  >
                                    {row.fname}
                                  </span>
                                </span>
                              );
                              newData.splice(index, 1, {
                                ...item
                              });
                              this.setState(
                                {
                                  data: newData,
                                  editingKey: ""
                                },
                                () => {
                                  handleFetchPostJson(api.rename_file, {
                                    new_name: row.fname,
                                    former_path: former_path
                                  });
                                }
                              );
                            } else {
                              this.setState({
                                data: newData,
                                editingKey: ""
                              });
                            }
                          });
                        }}
                        style={{ marginRight: 8, marginLeft: 8 }}
                      >
                        保存
                      </a>
                    )}
                  </EditableContext.Consumer>
                  {this.deleteComponent(record, "del")}
                </span>
              ) : (
                <span>
                  <span
                    onClick={e => {
                      if (record.type === "directory") return;
                      this.downloadfileFn(e, [this.deleteSprit(record.key)]);
                    }}
                    className={`${
                      record.type === "directory" ? " " : "file-txt"
                    }`}
                  >
                    {record.type === "directory" ? "--" : "下载"}
                  </span>

                  <a
                    disabled={editingKey !== ""}
                    onClick={e => {
                      e.stopPropagation();
                      this.setState({
                        editingKey: record.key,
                        rename: record.key
                      });
                    }}
                    style={{ marginLeft: 8, marginRight: 8 }}
                    className={`${record.type ? "" : "hide"}`}
                  >
                    <Icon type="edit" title="编辑" />
                  </a>
                </span>
              )}
            </span>
          );
        }
      }
    ];
  }

  componentDidMount() {
    const { state } = this.props.location;
    if (state) {
      this.setState({
        project_state: state && state.project_state
      });
    }
    if (this.blankType && this.blankProjectId) {
      if (this.blankType.substr(0, 3) !== "tec") {
        if (this.blankType.substr(0, 3) == "com") {
          this.setState({
            getStatus: "完成",
            project_state: "successed"
          });
        } else {
          this.innerProject(this.blankProjectId);
        }
      } else if (this.blankType.substr(0, 3) == "tec") {
        this.supProject(this.blankProjectId);
      }
    }

    if (state) {
      if (state.type == "plot") {
        this.projectFile();
        this.showplotparaFn();
      } else {
        this.commonDatafile();
        //然后获取 参数设置
        this.getProject_info();
      }
    } else {
      if (this.blankType.substr(0, 3) == "tec") {
        this.projectAnalysisFile();
        //然后获取 参数设置
        this.getProject_info();
      } else {
        this.commonDatafile();
        //然后获取 参数设置(分为分享项目与内部项目)
        this.getProject_info(this.blankType.substr(0, 3));
      }
    }
  }

  // 技术支持获取单个项目信息(从/analysisProcess/projectOverview云分析跳转到此页面)
  supProject = id => {
    handleFetchPostJson(manageApi.sup_project, {
      project_id: id
    }).then(({ data }) => {
      if (data.code === 2000) {
        this.setState({
          getStatus: data.project_info.data_state,
          project_state: statusTec(data.project_info.data_state).alias
        });
      }
    });
  };

  // 用户单个内部项目信息获取(从/analysisProcess/projectOverview云分析跳转到此页面)
  innerProject = id => {
    handleFetchPostJson(processApi.inner_project, {
      project_id: id
    }).then(({ data }) => {
      if (data.code === 2000) {
        this.setState({
          image: data.project_info.image,
          getStatus: data.project_info.analysis_project_state,
          project_state: statusInner(data.project_info.analysis_project_state)
            .alias
        });
      }
    });
  };

  getProject_info = value => {
    const { state } = this.props.location;
    let { para_data } = this.state;
    if (
      (state && state.project_id.substr(0, 2) == "SC") ||
      (this.blankProjectId && this.blankProjectId.substr(0, 2) == "SC")
    ) {
      return;
    } else if (
      (state && state.project_id.substr(0, 2) == "MI") ||
      (this.blankProjectId && this.blankProjectId.substr(0, 2) == "MI")
    ) {
      return;
    } else if (
      (state && state.project_id.substr(0, 2) == "MG") ||
      (this.blankProjectId && this.blankProjectId.substr(0, 2) == "MG")
    ) {
      return;
    } else if (
      (state && state.project_id.substr(0, 2) == "MT") ||
      (this.blankProjectId && this.blankProjectId.substr(0, 2) == "MT")
    ) {
      return;
    } else {
      handleFetchPostJson(
        typeApi[
          (state &&
            state.project_id.substr(0, 2) + (value == "com" ? "_share" : "")) ||
            (this.blankProjectId &&
              this.blankProjectId.substr(0, 2) +
                (value == "com" ? "_share" : ""))
        ],
        {
          project_id: (state && state.project_id) || this.blankProjectId
        }
      ).then(res => {
        if (res.data.code === 2000) {
          let para_info = res.data.para_info;
          if (para_info != null) {
            if (Array.isArray(para_info)) {
              para_info.forEach(item => {
                let obj = {};
                obj.name = item[0];
                obj.detail = item[1];
                para_data.push(obj);
              });
            } else {
              para_data = [
                {
                  name: "测序引物",
                  detail: ""
                },
                {
                  name: "测序区域",
                  detail: ""
                },
                {
                  name: "数据库",
                  detail: ""
                },
                {
                  name: "主要方法",
                  detail: {},
                  other: true
                },
                {
                  name: "流程版本",
                  detail: ""
                }
              ];
              para_data[0].detail =
                para_info.forward_primer !== ""
                  ? `F:${para_info.forward_primer} R:${para_info.reverse_primer}`
                  : "";
              para_data[1].detail = para_info.sequencing_region;
              para_data[2].detail = para_info.database;
              para_data[3].detail = para_info.primary_methods;
              para_data[4].detail = para_info.app_version;
            }
          }
          this.setState({
            para_data: para_data
          });
        }
      });
    }
  };

  // 处理文件夹最后一个反斜杠(不去掉下载会失败)
  deleteSprit = sprit => {
    if (sprit.charAt(sprit.length - 1) === "/") {
      return sprit.substr(0, sprit.length - 1);
    }
    return sprit;
  };

  //处理data数据
  dataFn = (data, path) => {
    let dataArr = [];
    data.forEach((val, index) => {
      dataArr.push({
        key: this.deleteSprit(val.path),
        fname: (
          <span type={`${val.type}`}>
            <span
              className={`file-style ${
                val.type === "directory"
                  ? "directory-icon"
                  : val.suffix
                  ? fileType[val.suffix]
                    ? fileType[val.suffix]
                    : "unknown-icon"
                  : "unknown-icon"
              }`}
            ></span>
            <span
              onClick={e => this.rowCell(e, val, index)}
              className={`${
                val.type === "directory" ? "file-txt" : "file-hover"
              }`}
            >
              {val.fname}
            </span>
          </span>
        ),
        value: val.fname,
        fsize: val.fsize,
        ftime: val.ftime ? val.ftime : "--",
        user: val.user,
        type: val.type
      });
    });
    this.setState({
      data: dataArr,
      loading: false,
      uploadBool: true,
      selectedRowKeys: [],
      uploadPath: data.length ? uploadPathFn(data[0].path) : path
    });
  };

  // 获取绘图项目文件
  projectFile = () => {
    this.setState({
      loading: true
    });
    let { state } = this.props.location;
    handleFetchGet(
      `${api.project_file}?project_id=${state && state.project_id}`
    ).then(res => {
      if (res.data.code === 2000) {
        this.dataFn(res.data.result_list, res.data.data_path);
      } else {
        this.setState({
          loading: false
        });
      }
    });
  };
  // 获取技术云分析项目文件
  projectAnalysisFile = () => {
    this.setState({
      loading: true
    });
    let { state } = this.props.location;
    handleFetchPostJson(api.mdpro_datafile, {
      project_id: (state && state.project_id) || this.blankProjectId
    }).then(res => {
      if (res.data.code === 2000) {
        this.dataFn(res.data.result_list, res.data.data_path);
      } else {
        this.setState({
          data: [],
          uploadBool: false,
          loading: false
        });
      }
    });
  };

  // 获取普通云分析项目文件
  commonDatafile = () => {
    this.setState({
      loading: true
    });
    let { state } = this.props.location;
    handleFetchPostJson(api.common_datafile, {
      project_id: (state && state.project_id) || this.blankProjectId
    }).then(res => {
      if (res.data.code === 2000) {
        this.dataFn(res.data.result_list, res.data.data_path);
      } else {
        this.setState({
          data: [],
          loading: false
        });
      }
    });
  };
  // 根据路径获取文件信息
  getFileinfo = () => {
    if (!this.state.fileType || this.state.fileType != "directory") return;
    this.setState({
      loading: true,
      type: true
    });
    let params = {
      file_path: this.state.path
    };
    handleFetchPostJson(api.get_fileinfo, params).then(res => {
      if (res.data.code === 2000) {
        this.dataFn(res.data.result_list, res.data.data_path);
      } else {
        this.setState({
          data: [],
          loading: false
        });
      }
    });
  };

  // 删除项目文件
  delfileFn = (type, list) => {
    if (!this.state.selectedRowKeys.length) return;
    let params = {
      del_filepath_list: list || this.state.selectedRowKeys
    };
    const { state } = this.props.location;
    handleFetchPostJson(api.delfile, params).then(res => {
      if (res.data.code === 2000) {
        if (this.state.type) {
          this.getFileinfo();
        } else {
          if (state && state.type === "plot") {
            this.projectFile();
          } else {
            this.projectAnalysisFile();
          }
        }
      } else {
        message.error("项目删除失败！");
      }
    });
  };

  // 下载
  downloadfileFn = (e, fileList) => {
    if (
      !fileList &&
      (!this.state.download ||
        (this.state.download && !this.state.selectedRowKeys.length))
    ) {
      return;
    }

    this.setState({
      download: false
    });
    let params = {
      file_list: fileList ? fileList : this.state.selectedRowKeys
    };
    handleFetchPostJson(api.downloadfile, params).then(res => {
      if (res.data.code === 2000) {
        location.href = res.data.file_path;
      } else {
        message.error("文件下载失败！");
      }
      this.setState({
        download: true
      });
    });
  };

  // 参数(云图汇)
  //此处是待定的问题 可能是废弃掉了 目前云图汇这块参数设置由于版本没有进行统一的情况 所以此处暂时废弃
  showplotparaFn = () => {
    // const { state } = this.props.location;
    // let params = {
    //   project_id: state && state.project_id,
    //   plot_type: state && state.en_name
    // };
    // handleFetchPostJson(api.showplotpara, params).then(res => {
    //   if (res.data.code === 2000) {
    //     this.setState({
    //       argArr: res.data.dict_list
    //     });
    //   }
    // });
  };

  //tab切换
  tabFn = tab => {
    this.setState({
      tab: tab
    });
  };

  // 面包屑
  breadcrumbFn = index => {
    if (
      this.state.breadcrumb.length == 1 ||
      this.state.breadcrumb.length - 1 == index ||
      this.state.loading
    ) {
      return;
    }
    const { state } = this.props.location;
    let data = [...this.state.breadcrumb];
    data = data.slice(0, index + 1);
    this.setState(
      {
        breadcrumb: data,
        path: data[index].path,
        type: index ? true : false
      },
      () => {
        if (index) {
          this.getFileinfo();
        } else {
          if (state && state.type === "plot") {
            this.projectFile();
          } else {
            this.projectAnalysisFile();
          }
        }
      }
    );
  };

  // 单元格事件
  rowCell = (e, val) => {
    e.stopPropagation();
    if (val.type !== "directory") {
      this.setState({
        preview: true,
        previewPath: val.path
      });
      return;
    }
    let data = [...this.state.breadcrumb];
    data.push({
      fname: val.fname,
      path: val.path
    });
    this.setState(
      {
        path: val.path,
        breadcrumb: data,
        fileType: val.type
      },
      () => {
        this.getFileinfo();
      }
    );
  };
  // 表格行事件
  rowFn = (e, record) => {
    let data = [...this.state.breadcrumb];
    data.push(record.key);
    this.setState(
      {
        path: record.key,
        breadcrumb: data,
        fileType: record.fname.props.type
      },
      () => {
        this.getFileinfo();
      }
    );
  };

  // 关闭预览弹框
  close = () => {
    this.setState({
      preview: false
    });
  };

  // 结果预览
  resultPreview = () => {
    const { state } = this.props.location;
    if (
      this.state.project_state === "failed" ||
      this.state.project_state === "ongoing"
    ) {
      return;
    } else {
      if (state && state.type === "plot") {
        this.preveiwFn();
      } else if (state || this.blankType) {
        if (this.state.project_state === "successed") {
          if (!this.state.sample_info_file) {
            message.error("暂无样本信息文件！");
            return;
          }
          if (scType.indexOf((state && state.type) || this.blankType) !== -1) {
            window.open(
              `${direct_obj.SC.url}?project_id=${
                this.blankProjectId || (state && state.project_id)
              }`,
              "_blank"
            );
          } else if (
            untargetedType.indexOf((state && state.type) || this.blankType) !==
            -1
          ) {
            window.open(
              `${direct_obj.MI.url}?project_id=${
                this.blankProjectId || (state && state.project_id)
              }&type=${this.blankType || (state && state.type)}`,
              "_blank"
            );
          } else if (
            metagenomeType.indexOf((state && state.type) || this.blankType) !==
            -1
          ) {
            window.open(
              `${direct_obj.MG.url}?project_id=${
                this.blankProjectId || (state && state.project_id)
              }&type=${this.blankType || (state && state.type)}`,
              "_blank"
            );
          } else if (
            macrotransType.indexOf((state && state.type) || this.blankType) !==
            -1
          ) {
            let obj = {
              macrotrans: "metagenome",
              com_macrotrans: "com_metagenome",
              tec_macrotrans: "tec_metagenome"
            };
            window.open(
              `${direct_obj.MT.url}?project_id=${
                this.blankProjectId || (state && state.project_id)
              }&type=${obj[this.blankType || (state && state.type)]}`,
              "_blank"
            );
          } else {
            history.push({
              pathname:
                transcriptomeType.indexOf(
                  (state && state.type) || this.blankType
                ) !== -1
                  ? "/transcriptomeProcess/transcriptomeOverview"
                  : bsaType.indexOf((state && state.type) || this.blankType) !==
                    -1
                  ? "/bsaAnalysisProcess/bsaAnalysisOverview"
                  : "/analysisProcess/projectOverview",
              state: {
                type: this.blankType || (state && state.type),
                project_id: this.blankProjectId || (state && state.project_id),
                sample_info_file: this.state.sample_info_file,
                data_source: state && state.dataSource
              }
            });
          }
        } else {
          this.startFlow();
        }
      }
    }
  };

  // 技术结果预览、内部项目结果预览
  resultPreviewTec = () => {
    const { state } = this.props.location;
    if (
      (!this.blankType ||
        (this.blankType && this.state.project_state !== "successed")) &&
      (!state || (state && state.project_state !== "successed"))
    ) {
      return;
    }

    if (scType.indexOf((state && state.type) || this.blankType) !== -1) {
      window.open(
        `${direct_obj.SC.url}?project_id=${
          this.blankProjectId || (state && state.project_id)
        }`,
        "_blank"
      );
    } else if (
      metagenomeType.indexOf((state && state.type) || this.blankType) !== -1
    ) {
      window.open(
        `${direct_obj.MG.url}?project_id=${
          this.blankProjectId || (state && state.project_id)
        }&type=${this.blankType || (state && state.type)}`,
        "_blank"
      );
    } else if (
      macrotransType.indexOf((state && state.type) || this.blankType) !== -1
    ) {
      let obj = {
        macrotrans: "metagenome",
        com_macrotrans: "com_metagenome",
        tec_macrotrans: "tec_metagenome"
      };
      window.open(
        `${direct_obj.MT.url}?project_id=${
          this.blankProjectId || (state && state.project_id)
        }&type=${obj[this.blankType || (state && state.type)]}`,
        "_blank"
      );
    } else if (
      untargetedType.indexOf((state && state.type) || this.blankType) !== -1
    ) {
      window.open(
        `${direct_obj.MI.url}?project_id=${
          this.blankProjectId || (state && state.project_id)
        }&type=${this.blankType || (state && state.type)}`,
        "_blank"
      );
    } else {
      history.push({
        pathname:
          transcriptomeType.indexOf((state && state.type) || this.blankType) !==
          -1
            ? "/transcriptomeProcess/transcriptomeOverview"
            : bsaType.indexOf((state && state.type) || this.blankType) !== -1
            ? "/bsaAnalysisProcess/bsaAnalysisOverview"
            : "/analysisProcess/projectOverview",
        state: {
          type: this.blankType || (state && state.type),
          project_id: this.blankProjectId || (state && state.project_id)
        }
      });
    }
  };

  // 启动云分析(外部项目)
  startFlow = () => {
    const { state } = this.props.location;
    handleFetchPostJson(api.start_flow, {
      project_id: state && state.project_id
    }).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          project_state: "ongoing"
        });
      } else {
        message.error("启动分析失败！");
      }
    });
  };

  //文件预览(云图汇-调用脚本的)
  preveiwFn = () => {
    const { state } = this.props.location;
    history.push({
      pathname: "/chart/" + state.en_name,
      state: {
        project_id: state.project_id
      }
    });
  };

  // 新建文件件接口
  buildFolderFn = folder => {
    let { type, uploadPath, path } = this.state;
    let params = {
      folder_name: folder,
      folder_build_path: uploadPath || path
    };
    handleFetchPostJson(api.buildFolder, params).then(() => {
      if (type) {
        this.getFileinfo();
      } else {
        this.projectAnalysisFile();
      }
    });
  };

  // 添加
  add = () => {
    let { data } = this.state;
    let time = new Date().getTime();
    const newData = {
      key: time.toString(),
      fname: this.fnameFn("newDir")
    };
    this.setState({
      data: [newData, ...data]
    });
  };

  // 添加Input输入框
  fnameFn = value => {
    return (
      <span>
        <span className="file-style directory-icon"></span>
        <Input
          onChange={this.addChange}
          value={value}
          className={`add-in${!value ? " fail-border" : ""}`}
        />
        <Icon
          type="check"
          className="add-check"
          onClick={() => {
            if (!folder.test(value)) {
              message.error(
                "文件夹名字只能为下划线、小数点、数字、字母、中横线、中文"
              );
              return;
            }
            let data = [...this.state.data];
            let time = new Date().getTime();
            let sameName = false;
            for (let i = 0; i < data.length; i++) {
              if (data[i].value === value) {
                sameName = true;
                break;
              }
            }
            if (sameName) {
              this.buildFolderFn(value + "_" + time);
            } else {
              this.buildFolderFn(value);
            }
          }}
        />
        <Icon
          type="close"
          className="add-close"
          onClick={() => {
            let data = [...this.state.data];
            this.setState({
              data: data.splice(1)
            });
          }}
        />
      </span>
    );
  };
  // 修改新建文件夹名
  addChange = e => {
    let value = e.target.value;
    let data = [...this.state.data];
    data[0].fname = this.fnameFn(value);
    this.setState({
      data
    });
  };

  // 删除组件
  deleteComponent = (record, del) => {
    return record.mode === "publicData" && !this.state.admin ? (
      <a style={{ marginLeft: 10, color: "#ccc" }}>
        <Icon type="delete" title="删除" />
      </a>
    ) : (
      <Popconfirm
        title={`${del ? "确定要取消吗?" : "确定要删除吗?"}`}
        cancelText="取消"
        okText="确定"
        onCancel={e => {
          e.stopPropagation();
        }}
        onConfirm={e => {
          e.stopPropagation();
          this.setState({
            editingKey: ""
          });

          if (!del && record.type === "directory") {
            message.warning("文件夹暂时不能删除！");
          } else if (!del) {
            this.delfileFn("single", [record.key]);
          }
        }}
        onClick={e => {
          e.stopPropagation();
        }}
      >
        {del ? (
          <a>取消</a>
        ) : (
          <a
            style={{ marginLeft: 10 }}
            className={`${record.type ? "" : "hide"}`}
          >
            <Icon type="delete" title="删除" />
          </a>
        )}
      </Popconfirm>
    );
  };
  //编辑
  isEditing = record => {
    return record.key === this.state.editingKey;
  };

  render() {
    let {
      uploadPath,
      data,
      uploadBool,
      image,
      getStatus,
      project_state,
      para_data,
      para_column
    } = this.state;
    let { state } = this.props.location;
    // 监听checkbox变化
    const rowSelection = {
      onChange: selectedRowKeys => {
        this.setState({
          selectedRowKeys: selectedRowKeys
        });
      },
      getCheckboxProps: record => ({
        disabled: record.type === "directory",
        type: record.type
      }),
      selectedRowKeys: this.state.selectedRowKeys
    };
    // 编辑单元格组件
    const components = {
      body: {
        cell: EditableCell
      }
    };

    let columns = this.columns.map(col => {
      if (!col.editable) {
        return col;
      }
      return {
        ...col,
        onCell: record => {
          return {
            record,
            inputType: col.dataIndex === "fname" ? "text" : "number",
            dataIndex: col.dataIndex,
            title: col.title,
            editing: this.isEditing(record)
          };
        }
      };
    });

    return (
      <div className="project-detail">
        {/* 文件预览组件 */}
        {this.state.preview ? (
          <PreviewInfo
            preview={{ path: this.state.previewPath, close: this.close }}
          />
        ) : null}
        {/* title */}
        <div className="title">
          {this.blankType || state ? (
            <BreadcrumbOwn
              breadcrumb={
                state
                  ? state.type == "plot"
                    ? breadcrumbType.plot
                    : breadcrumbType.analysis
                  : breadcrumbType.analysis
              }
            />
          ) : null}
        </div>
        {/* 项目详情img和id */}
        <div className="center">
          <div
            className={`center-item1 ${
              state && state.en_name ? " show" : " hide"
            }`}
            style={{
              backgroundImage: `url(${getToolIconUrl(state && state.en_name)})`
            }}
          ></div>
          {state && state.type == "plot" ? (
            <img
              src={image || (state && state.img)}
              className={`center-img${
                image || (state && state.img) ? " show" : " hide"
              }`}
            />
          ) : (
            <img
              src={require(`../../image/${
                image_list[
                  (state && state.project_id.substr(0, 2)) ||
                    (this.blankProjectId && this.blankProjectId.substr(0, 2))
                ]
              }.png`)}
              className="center-img show"
            />
          )}

          <div className="center-item2">
            <div className="id">
              {this.blankProjectId || (state && state.project_id)}
            </div>
            <div className="status">
              <span className="status-item1">状态:</span>
              {state ? (
                state.type == "plot" ? (
                  <span
                    className={`status-item2${status[project_state].class}`}
                  >
                    {status[project_state].txt}
                  </span>
                ) : (
                  <span
                    className={`status-item2${status[project_state].class}`}
                  >
                    {state.status}
                  </span>
                )
              ) : (
                <span className={`status-item2${status[project_state].class}`}>
                  {getStatus}
                </span>
              )}
            </div>
          </div>
          {allType.includes(this.blankType) ||
          (state && allType.includes(state.type)) ? (
            <div
              onClick={this.resultPreviewTec}
              className={`center-item3${
                project_state !== "successed" ||
                (state && state.project_state !== "successed")
                  ? " center-fail"
                  : ""
              }`}
            >
              结果查看
            </div>
          ) : state && project_state ? (
            <div
              onClick={this.resultPreview}
              className={`center-item3${status[project_state].resultClass}`}
            >
              {status[project_state].result}
            </div>
          ) : null}
        </div>
        {/* 项目数据、参数、励志 */}
        <div className="tab">
          <div
            onClick={() => this.tabFn(0)}
            className={`tab-item1${!this.state.tab ? " active" : ""}`}
          >
            项目数据
          </div>
          <div
            onClick={() => this.tabFn(1)}
            className={`tab-item2${this.state.tab == 1 ? " active" : ""}`}
          >
            参数设置
          </div>
          <div
            onClick={() => this.tabFn(2)}
            className={`tab-item3${this.state.tab == 2 ? " active" : ""}`}
          >
            日志信息
          </div>
        </div>
        {/* 项目数据 */}
        <div className={`data${!this.state.tab ? " show" : " hide"}`}>
          {/* delete/download */}
          <div className="btn">
            <Popconfirm
              title="确定要删除吗？"
              cancelText="取消"
              okText="确定"
              onConfirm={this.delfileFn}
              disabled={this.state.selectedRowKeys.length ? false : true}
            >
              <div
                className={`btn-item1${
                  this.state.selectedRowKeys.length ? " btn-active" : ""
                }`}
              >
                <div
                  className={`delete${
                    this.state.selectedRowKeys.length ? " delete-active" : ""
                  }`}
                ></div>
                <span>删除</span>
              </div>
            </Popconfirm>
            <div
              onClick={this.downloadfileFn}
              className={`btn-item2${
                this.state.selectedRowKeys.length ? " btn-active" : ""
              }`}
            >
              <div
                className={`download${
                  this.state.selectedRowKeys.length ? " download-active" : ""
                }`}
              ></div>
              <span>下载</span>
            </div>
            <div
              className={`btn-item3${
                (state && state.type.substr(0, 3) == "tec") ||
                (this.blankType && this.blankType.substr(0, 3) == "tec")
                  ? " btn-upload"
                  : " hide"
              }`}
            >
              <Upload
                {...{
                  disabled: !uploadBool,
                  showUploadList: false,
                  beforeUpload: file => {
                    if (file.size / 1024 / 1024 > 100) {
                      message.error("上传文件不能超过100M！");
                      return false;
                    } else if (forbidFile.test(file.name)) {
                      message.error("暂不支持该格式文件上传！");
                      return false;
                    }
                  },
                  customRequest: ({ file }) => {
                    let formData = new FormData();
                    formData.append(
                      "dest_diectory",
                      uploadPath || this.state.path
                    );
                    formData.append("upload_file", file);
                    handleFetchPostJson(api.upload_userfile, formData)
                      .then(res => {
                        if (res.data.code === 2000) {
                          if (res.data.result.fail_upload) {
                            message.error("上传失败，请重新上传！");
                          } else {
                            message.success("上传成功！");
                            if (this.state.path) {
                              this.getFileinfo();
                            } else {
                              this.projectAnalysisFile();
                            }
                          }
                        } else {
                          message.error(res.data.message);
                        }
                      })
                      .catch(() => {
                        message.error("上传失败，请重新上传！");
                      });
                  }
                }}
              >
                <IconFont
                  icon="icon-upload"
                  style={{
                    marginRight: 10
                  }}
                />
                <span>上传</span>
              </Upload>
            </div>
            <div onClick={this.add} className="btn-item4">
              <div className="folder"></div>
              <span>新建文件夹</span>
            </div>
          </div>
          {/* Breadcrumb面包屑 */}
          <div className="breadcrumb">
            <Breadcrumb separator=">">
              {this.state.breadcrumb.map((item, index) => (
                <Breadcrumb.Item
                  key={item}
                  onClick={() => this.breadcrumbFn(index)}
                  className={`${
                    this.state.breadcrumb.length == 1 ||
                    this.state.breadcrumb.length - 1 == index
                      ? ""
                      : "breadcrumb-hover"
                  }`}
                >
                  {item.fname}
                </Breadcrumb.Item>
              ))}
            </Breadcrumb>
          </div>
          {/* table */}
          <div className="table">
            <EditableContext.Provider value={this.props.form}>
              <Table
                pagination={false}
                components={components}
                loading={this.state.loading}
                rowSelection={rowSelection}
                columns={columns}
                dataSource={data}
              />
            </EditableContext.Provider>
          </div>
        </div>
        {/* 参数设置 */}
        <div className={`set${this.state.tab == 1 ? " show" : " hide"}`}>
          {state && state.type == "plot" ? (
            <div
              className={`set-item${
                state && state.type === "plot" ? " show" : " hide"
              }`}
            >
              {/* {this.state.argArr.length != 0 ? (
                this.state.argArr.map((item, index) => (
                  <div className="set-subtitle" key={item.en_name + index}>
                    <div className="set-subtitle-item1">{item.ch_name}:</div>
                    <div className="set-subtitle-item2">{item.value}</div>
                  </div>
                ))
              ) : ( */}
              <div>暂无数据</div>
              {/* )} */}
            </div>
          ) : (
            <div className="set-item show">
              {para_data.length != 0 ? (
                <Table
                  bordered
                  pagination={false}
                  columns={para_column}
                  dataSource={para_data}
                  showHeader={false}
                  rowKey={(record, index) => `tableKey${index}`}
                />
              ) : (
                <div>暂无数据</div>
              )}
            </div>
          )}
        </div>
        {/* 日志信息 */}
        <div className={`log${this.state.tab == 2 ? " show" : " hide"}`}>
          <div className="log-nodata">
            <div className="log-nodata-item">
              <img src={require("../../image/nomail.png")} />
              <div>没有任何信息！</div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
const EditableFormTable = Form.create()(EditableTable);
export default EditableFormTable;
