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
import api from "../../fetch/fetch";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import { history } from "../../App";
import { IconFont } from "../../components/common/IconFontComponent";
import { folder, fileType, forbidFile } from "../../utils/utils";
import { getToolIconUrl, getUrlParam } from "@/utils/commonMethod";
import { direct_obj } from "../analysis/OverView";
import "../../style/projectDetail";

// const analysisType = ["inner", "common", "technique"];
// const transcriptomeType = [
//   "transcriptome",
//   "com_transcriptome",
//   "tec_transcriptome"
// ];
// const bsaType = ["bsaAnalysis", "com_bsaAnalysis", "tec_bsaAnalysis"];
// const scType = ["scAnalysis", "com_scAnalysis", "tec_scAnalysis"];
// const metagenomeType = ["metagenome", "com_metagenome", "tec_metagenome"];
// const macrotransType = ["macrotrans", "com_macrotrans", "tec_macrotrans"];
// const untargetedType = ["untargeted", "com_untargeted", "tec_untargeted"];
// const microbiomeType = ["microbiome", "com_microbiome", "tec_microbiome"];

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
  } else if (state === "分享成功") {
    result = {
      class: "",
      alias: "successed"
    };
  } else if (state === "分享中") {
    result = {
      class: "",
      alias: "ongoing"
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
  failed: {
    txt: "失败",
    class: " fail-color",
    resultClass: " center-fail",
    result: "结果查看"
  },
  ongoing: {
    txt: "运行中",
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

class EditableCell extends Component {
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
      tab: 0,
      editingKey: "",
      download: true,
      loading: false,
      data: [],
      argArr: [],
      type: false,
      fileType: "",
      path: "",
      preview: false,
      previewPath: "",
      uploadPath: "",
      uploadBool: false,
      breadcrumb: [
        {
          fname: "Home",
          path: ""
        }
      ],
      selectedRowKeys: [],
      project_state: "failed",
      applysis_apply_pngpath: ""
    };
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
          if (
            (this.props.location.state
              ? this.props.location.state.type
              : getUrlParam("type")
            ).search("tec") !== -1
          ) {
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
                        editingKey: record.key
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
    if (state && state.type == "plot") {
      this.projectFile();
      this.setState({
        project_state: state.project_state
      });
    } else {
      let type, project_id;
      if (getUrlParam("project_id") != undefined) {
        type = getUrlParam("type");
        project_id = getUrlParam("project_id");
      } else {
        type = state.type;
        project_id = state.project_id;
      }

      handleFetchGet(`manager/projectdetail/${project_id}`).then(res => {
        if (res.data.code == 2000) {
          const { analysis_project_state, applysis_apply_pngpath } =
            res.data.payload;
          this.setState({
            project_state:
              analysis_project_state == "完成" ? "successed" : "failed",
            applysis_apply_pngpath: applysis_apply_pngpath
          });
        }
      });

      if (type.substr(0, 3) == "tec") {
        this.projectAnalysisFile();
        // this.setState({
        //   project_state: statusTec(state.project_state).alias
        // });
      } else {
        // this.setState({
        //   project_state:
        //     state.type.substr(0, 3) == "com"
        //       ? statusTec(state.project_state).alias
        //       : statusInner(state.project_state).alias
        // });
        this.commonDatafile();
      }
    }
  }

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
    handleFetchGet(`${api.project_file}?project_id=${state.project_id}`).then(
      res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list, res.data.data_path);
        } else {
          this.setState({
            loading: false
          });
        }
      }
    );
  };
  // 获取技术云分析项目文件
  projectAnalysisFile = () => {
    this.setState({
      loading: true
    });
    let { state } = this.props.location;
    let project_id =
      getUrlParam("project_id") !== undefined
        ? getUrlParam("project_id")
        : state.project_id;
    handleFetchPostJson(api.mdpro_datafile, {
      project_id: project_id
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
    let project_id =
      getUrlParam("project_id") !== undefined
        ? getUrlParam("project_id")
        : state.project_id;
    handleFetchPostJson(api.common_datafile, {
      project_id: project_id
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
    let selectedRowKeys = this.state.selectedRowKeys;
    if (!selectedRowKeys.length) return;
    let params = {
      del_filepath_list: list || selectedRowKeys
    };
    const { state } = this.props.location;
    let types =
      getUrlParam("type") !== undefined ? getUrlParam("type") : state.type;
    handleFetchPostJson(api.delfile, params).then(res => {
      if (res.data.code === 2000) {
        if (this.state.type) {
          this.getFileinfo();
        } else {
          if (types === "plot") {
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
    const { download, selectedRowKeys } = this.state;
    if (!fileList && (!download || (download && !selectedRowKeys.length))) {
      return;
    }
    this.setState({
      download: false
    });
    let params = {
      file_list: fileList ? fileList : selectedRowKeys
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

  //tab切换
  tabFn = tab => {
    this.setState({
      tab: tab
    });
  };

  // 面包屑
  breadcrumbFn = index => {
    let { breadcrumb, loading } = this.state;
    const { state } = this.props.location;
    let type =
      getUrlParam("type") !== undefined ? getUrlParam("type") : state.type;

    if (breadcrumb.length == 1 || breadcrumb.length - 1 == index || loading) {
      return;
    }
    let data = [...breadcrumb];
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
          if (type === "plot") {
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

  // 关闭预览弹框
  close = () => {
    this.setState({
      preview: false
    });
  };

  // 结果预览
  resultPreview = () => {
    const { state } = this.props.location;
    let type =
        getUrlParam("type") !== undefined ? getUrlParam("type") : state.type,
      project_id =
        getUrlParam("project_id") !== undefined
          ? getUrlParam("project_id")
          : state.project_id;

    const { project_state } = this.state;
    if (project_state === "failed" || project_state === "ongoing") {
      return false;
    } else {
      if (type === "plot") {
        this.preveiwFn();
      } else {
        if (project_state === "successed") {
          let oldProject = ["TR", "BS"];
          if (project_id.substr(0, 2) !== "MD") {
            if (oldProject.indexOf(project_id.substr(0, 2)) == -1) {
              window.open(
                `${
                  direct_obj[project_id.substr(0, 2)].url
                }?project_id=${project_id}&type=${type}`,
                "_blank"
              );
            } else {
              history.push({
                pathname:
                  project_id.substr(0, 2) == "TR"
                    ? "/transcriptomeProcess/transcriptomeOverview"
                    : "/bsaAnalysisProcess/bsaAnalysisOverview",
                state: {
                  type: type,
                  project_id: project_id
                }
              });
            }
          } else {
            if (type.search("microbiome") !== -1) {
              window.open(
                `/microbiomeProcess/overview?project_id=${project_id}&type=${type}`,
                "_blank"
              );
            } else {
              history.push({
                pathname: "/analysisProcess/projectOverview",
                state: {
                  type: type,
                  project_id: project_id
                }
              });
            }
          }
        }
      }
    }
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
      project_state,
      selectedRowKeys,
      preview,
      previewPath,
      tab,
      path,
      breadcrumb,
      loading,
      applysis_apply_pngpath
    } = this.state;
    let { state } = this.props.location;
    let type =
        getUrlParam("type") !== undefined ? getUrlParam("type") : state.type,
      project_id =
        getUrlParam("project_id") !== undefined
          ? getUrlParam("project_id")
          : state.project_id;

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
      selectedRowKeys: selectedRowKeys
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
        {preview ? (
          <PreviewInfo preview={{ path: previewPath, close: this.close }} />
        ) : null}
        {/* title */}
        <div className="title">
          <BreadcrumbOwn
            breadcrumb={
              type == "plot"
                ? ["项目概况", "云图汇", "项目详情"]
                : ["项目概况", "云分析", "分析详情"]
            }
          />
        </div>
        {/* 项目详情img和id */}
        <div className="center">
          {type == "plot" ? (
            <div
              className="center-item1 show"
              style={{
                backgroundImage: `url(${getToolIconUrl(state.en_name)})`
              }}
            ></div>
          ) : (
            <img src={applysis_apply_pngpath} className="center-img show" />
          )}
          <div className="center-item2">
            <div className="id">{project_id}</div>
            <div className="status">
              <span className="status-item1">状态:</span>
              <span className={`status-item2${status[project_state].class}`}>
                {status[project_state].txt}
              </span>
            </div>
          </div>

          <div
            onClick={this.resultPreview}
            className={`center-item3${status[project_state].resultClass}`}
          >
            {status[project_state].result}
          </div>
        </div>
        {/* 项目数据、参数、励志 */}
        <div className="tab">
          <div
            onClick={() => this.tabFn(0)}
            className={`tab-item1${!tab ? " active" : ""}`}
          >
            项目数据
          </div>
          <div
            onClick={() => this.tabFn(1)}
            className={`tab-item2${tab == 1 ? " active" : ""}`}
          >
            参数设置
          </div>
          <div
            onClick={() => this.tabFn(2)}
            className={`tab-item3${tab == 2 ? " active" : ""}`}
          >
            日志信息
          </div>
        </div>
        {/* 项目数据 */}
        <div className={`data${!tab ? " show" : " hide"}`}>
          {/* delete/download */}
          <div className="btn">
            <Popconfirm
              title="确定要删除吗？"
              cancelText="取消"
              okText="确定"
              onConfirm={this.delfileFn}
              disabled={selectedRowKeys.length ? false : true}
            >
              <div
                className={`btn-item1${
                  selectedRowKeys.length ? " btn-active" : ""
                }`}
              >
                <div
                  className={`delete${
                    selectedRowKeys.length ? " delete-active" : ""
                  }`}
                ></div>
                <span>删除</span>
              </div>
            </Popconfirm>
            <div
              onClick={this.downloadfileFn}
              className={`btn-item2${
                selectedRowKeys.length ? " btn-active" : ""
              }`}
            >
              <div
                className={`download${
                  selectedRowKeys.length ? " download-active" : ""
                }`}
              ></div>
              <span>下载</span>
            </div>
            <div
              className={`btn-item3${
                type.substr(0, 3) == "tec" ? " btn-upload" : " hide"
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
                    formData.append("dest_diectory", uploadPath || path);
                    formData.append("upload_file", file);
                    handleFetchPostJson(api.upload_userfile, formData)
                      .then(res => {
                        if (res.data.code === 2000) {
                          if (res.data.result.fail_upload) {
                            message.error("上传失败，请重新上传！");
                          } else {
                            message.success("上传成功！");
                            if (path) {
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
              {breadcrumb.map((item, index) => (
                <Breadcrumb.Item
                  key={item}
                  onClick={() => this.breadcrumbFn(index)}
                  className={`${
                    breadcrumb.length == 1 || breadcrumb.length - 1 == index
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
                loading={loading}
                rowSelection={rowSelection}
                columns={columns}
                dataSource={data}
              />
            </EditableContext.Provider>
          </div>
        </div>
        {/* 参数设置 */}
        <div className={`set${tab == 1 ? " show" : " hide"}`}>
          {type == "plot" ? (
            <div className={`set-item${type === "plot" ? " show" : " hide"}`}>
              <div>暂无数据</div>
            </div>
          ) : (
            <div className="set-item show">
              <div>暂无数据</div>
            </div>
          )}
        </div>
        {/* 日志信息 */}
        <div className={`log${tab == 2 ? " show" : " hide"}`}>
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
