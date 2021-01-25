import React, { Component } from "react";
import {
  Input,
  Breadcrumb,
  Table,
  Popconfirm,
  Form,
  Icon,
  message
} from "antd";
import PreviewInfo from "../common/PreviewInfo";
import UploadFile from "../common/UploadFile";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import { fileType, folder } from "../../utils/utils";
import api from "../../fetch/fetch";
import "../../style/itemWrapCommon";
import "../../style/projectData";
const { Search } = Input;
// 个人和公共name
const perPub = {
  personData: {
    loading: "perLoading",
    bread: "perBreadcrumb"
  },
  publicData: {
    loading: "pubLoading",
    bread: "pubBreadcrumb"
  },
  0: "perEditKey",
  1: "pubEditKey"
};
// 下载
const download = {
  0: "perDownload",
  1: "pubDownload"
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

class EditableTable extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      perBreadcrumb: [
        {
          fname: "个人数据",
          path: ""
        }
      ], //个人面包屑
      pubBreadcrumb: [
        {
          fname: "公共数据",
          path: ""
        }
      ], //公共面包屑
      perLoading: false, //个人loading
      pubLoading: false, //公共loading
      personData: [], //个人数据
      publicData: [], //公共数据
      perEditKey: [], //个人选中数据
      pubEditKey: [], //公共选中数据
      copyMove: true, //显示复制移动弹框
      editingKey: "",
      title: "", //复制、移动title
      tab: 0, //tab状态
      admin: false, //权限
      addPer: true, //允许添加个人文件夹
      addPub: true, //允许添加公共文件夹
      perPath: "", //个人路径
      pubPath: "", //公共路径
      rename: [], //修改文件名
      preview: false, //预览
      previewPath: "", //预览路径
      upload: false, //显示上传文件
      createUpload: false, //显示上传文件组件
      uploadPath: "", //上传文件路径
      homeDir: true, //判断当前是否在根目录
      perDownload: true,
      pubDownloadL: true
    };
    this.columns = [
      {
        title: "文件名称",
        dataIndex: "fname",
        editable: true
        // sorter: true
      },
      {
        title: "大小",
        dataIndex: "fsize",
        editable: true
        // sorter: true
      },
      {
        title: "日期",
        dataIndex: "ftime",
        editable: true
        // sorter: true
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
          const { editingKey } = this.state;
          const editable = this.isEditing(record);
          return (
            <span>
              {editable ? (
                <span>
                  <EditableContext.Consumer>
                    {form => (
                      <a
                        onClick={e => {
                          e.stopPropagation();
                          form.validateFields((error, row) => {
                            if (error) {
                              return;
                            }
                            const newData = [...this.state[record.mode]];
                            const index = newData.findIndex(
                              item => record.key === item.key
                            );
                            let val = {
                              ...row,
                              type: record.type,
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
                                    onClick={e =>
                                      this.rowCell(e, val, record.mode)
                                    }
                                    className="file-txt"
                                  >
                                    {row.fname}
                                  </span>
                                </span>
                              );
                              newData.splice(index, 1, {
                                ...item
                                // ...row
                              });
                              this.setState(
                                {
                                  [record.mode]: newData,
                                  editingKey: ""
                                },
                                () => {
                                  handleFetchPostJson(api.rename_file, {
                                    new_name: row.fname,
                                    former_path: this.state.rename[
                                      this.state.tab ? 1 : 0
                                    ]
                                  })
                                    .then(res => {})
                                    .catch(err => {});
                                }
                              );
                            } else {
                              this.setState({
                                [record.mode]: newData,
                                editingKey: ""
                              });
                            }
                          });
                        }}
                        style={{ marginRight: 8 }}
                      >
                        保存
                      </a>
                    )}
                  </EditableContext.Consumer>
                  {this.deleteComponent(record, "del")}
                  {/* {this.deleteComponent(record)} */}
                </span>
              ) : (
                <span>
                  {record.mode === "publicData" && !this.state.admin ? (
                    <a>
                      <Icon
                        type="edit"
                        style={{ color: "#ccc" }}
                        title="编辑"
                      />
                    </a>
                  ) : (
                    <a
                      disabled={editingKey !== ""}
                      onClick={e => {
                        e.stopPropagation();
                        let data = [...this.state.rename];
                        data[this.state.tab ? 1 : 0] = record.key;
                        this.setState({
                          editingKey: record.key,
                          rename: data
                        });
                      }}
                      className={`${record.type ? "" : "hide"}`}
                    >
                      <Icon type="edit" title="编辑" />
                    </a>
                  )}
                  {/* {this.deleteComponent(record)} */}
                </span>
              )}
              {this.deleteComponent(record)}
            </span>
          );
        }
      }
    ];
  }

  componentDidMount() {
    this.personData();
    this.publicData();
  }
  // 删除组件
  deleteComponent = (record, del) => {
    return record.mode === "publicData" && !this.state.admin ? (
      <a style={{ marginLeft: 10, color: "#ccc" }}>
        <Icon type="delete" title="删除" />
      </a>
    ) : (
      <Popconfirm
        title={`${del ? "确定要取消吗?" : "确定要删除吗?"}`}
        // disabled={false}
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
            this.delfileFn(record.mode, [record.key]);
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

  // 新建文件件接口
  buildFolderFn = folder => {
    let data = [...this.state[this.state.tab ? "publicData" : "personData"]];
    this.setState({
      [this.state.tab ? "addPub" : "addPer"]: true
    });

    let params = {
      folder_name: folder,
      folder_build_path: this.state[this.state.tab ? "pubPath" : "perPath"]
    };
    handleFetchPostJson(api.buildFolder, params)
      .then(res => {
        let value = {
          type: "directory",
          path: this.state[this.state.tab ? "pubPath" : "perPath"]
        };
        let name = this.state.tab ? "publicData" : "personData";
        this.getFileinfo(value, name);
      })
      .catch(err => {});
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
            let data = [
              ...this.state[this.state.tab ? "publicData" : "personData"]
            ];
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
            let data = [
              ...this.state[this.state.tab ? "publicData" : "personData"]
            ];
            this.setState({
              [this.state.tab ? "addPub" : "addPer"]: true,
              [this.state.tab ? "publicData" : "personData"]: data.splice(1)
            });
          }}
        />
      </span>
    );
  };
  // 添加
  add = () => {
    if (
      (this.state.tab &&
        (!this.state.admin || (this.state.admin && !this.state.addPub))) ||
      (!this.state.tab && !this.state.addPer)
    )
      return;
    let time = new Date().getTime();
    const newData = {
      key: time.toString(),
      fname: this.fnameFn("newDir")
    };
    this.setState({
      [this.state.tab ? "addPub" : "addPer"]: false,
      [this.state.tab ? "publicData" : "personData"]: [
        newData,
        ...this.state[this.state.tab ? "publicData" : "personData"]
      ]
    });
  };

  // 修改新建文件夹名
  addChange = e => {
    let value = e.target.value;
    let data = [...this.state[this.state.tab ? "publicData" : "personData"]];
    data[0].fname = this.fnameFn(value);
    this.setState({
      [this.state.tab ? "publicData" : "personData"]: data
    });
  };
  // 多个删除
  multipleDelete = () => {
    if (!this.state[perPub[this.state.tab]].length) return;
    let mode = this.state.tab ? "publicData" : "personData";
    this.delfileFn(mode, this.state[perPub[this.state.tab]]);
  };

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows) => {
    // console.log(selectedRowKeys);
    this.setState({
      [perPub[this.state.tab]]: selectedRowKeys
    });
  };

  //排序
  tableSorterFn = (pagination, filters, sorter) => {};

  // tab切换
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 复制、移动文件
  sureCancel = index => {
    this.setState({
      copyMove: index ? true : false
    });
  };

  // 处理文件夹最后一个反斜杠(不去掉下载会失败)
  deleteSprit = sprit => {
    if (sprit.charAt(sprit.length - 1) === "/") {
      return sprit.substr(0, sprit.length - 1);
    }
    return sprit;
  };

  // 数据渲染
  dataFn = (data, name) => {
    let dataArr = [];
    data.forEach((val, index) => {
      dataArr.push({
        key: this.deleteSprit(val.path),
        // key: val.path,
        fname: (
          <span>
            <span
              className={`file-style ${
                val.type === "directory"
                  ? fileType[val.type]
                  : fileType[val.suffix]
                  ? fileType[val.suffix]
                  : " unknown-icon"
              }`}
            ></span>
            <span
              onClick={e => this.rowCell(e, val, name)}
              className={`${
                val.type === "directory" ? "file-txt" : "file-hover"
              }`}
            >
              {val.fname}
            </span>
          </span>
        ),
        fsize: val.fsize,
        ftime: val.ftime,
        user: val.user,
        type: val.type,
        mode: name,
        suffix: val.suffix,
        value: val.fname
      });
    });
    this.setState({
      [perPub[name].loading]: false,
      [name]: dataArr,
      [perPub[this.state.tab]]: []
    });
  };
  // 单元格事件
  rowCell = (e, val, name) => {
    e.stopPropagation();
    if (val.type !== "directory") {
      this.setState({
        preview: true,
        previewPath: val.path
      });
      return;
    }
    let data = [...this.state[perPub[name].bread]];
    data.push({
      fname: val.fname,
      path: val.path
    });
    this.setState({
      [perPub[name].bread]: data
    });
    this.getFileinfo(val, name);
  };
  // 个人云端数据
  personData = () => {
    this.setState({
      perLoading: true
    });
    handleFetchPostJson(api.project_data, {
      data_type: "p"
    })
      .then(res => {
        if (res.data.data === 2000) {
          this.dataFn(res.data.result_list, "personData");
          this.setState({
            addPer: true,
            perEditKey: [],
            perPath: res.data.parent_path + "/work/output/drawtool/"
          });
        } else {
          message.error("获取数据失败");
        }
      })
      .catch(err => {});
  };
  // 个人云端数据
  publicData = () => {
    this.setState({
      pubLoading: true
    });
    handleFetchGet(api.public_data)
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list, "publicData");
          this.setState({
            addPub: true,
            pubEditKey: [],
            pubPath: res.data.parent_path
          });
        } else {
          message.error("获取数据失败");
        }
      })
      .catch(err => {});
  };
  // 根据路径获取文件信息
  getFileinfo = (val, name) => {
    if (val.type !== "directory") return;
    this.setState({
      type: true,
      [this.state.tab ? "pubPath" : "perPath"]: val.path,
      [perPub[name].loading]: true,
      [this.state.tab ? "addPub" : "addPer"]: true
    });
    let params = {
      file_path: val.path
    };
    handleFetchPostJson(api.get_fileinfo, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data.result_list, name);
        } else {
          this.setState({
            [name]: [],
            [perPub[name].loading]: false,
            [this.state.tab ? "pubEditKey" : "perEditKey"]: []
          });
        }
      })
      .catch(err => {});
  };

  // 面包屑
  breadcrumbFn = (name, index) => {
    if (
      this.state[perPub[name].bread].length == 1 ||
      this.state[perPub[name].bread].length - 1 == index ||
      this.state[perPub[name].loading]
    )
      return;
    let data = [...this.state[perPub[name].bread]];
    data = data.slice(0, index + 1);
    this.setState(
      {
        [perPub[name].bread]: data
      },
      () => {
        if (index) {
          this.getFileinfo({ path: data[index].path, type: "directory" }, name);
        } else {
          if (perPub[name].bread === "perBreadcrumb") {
            this.personData();
          } else {
            this.publicData();
          }
        }
      }
    );
  };

  // 删除项目文件
  delfileFn = (mode, list) => {
    if (mode === "publicData") return;
    let params = {
      del_filepath_list: list
    };
    handleFetchPostJson(api.delfile, params)
      .then(res => {
        if (this.state[perPub[mode].bread].length != 1) {
          this.getFileinfo(
            {
              type: "directory",
              path: this.state[perPub[mode].bread][
                this.state[perPub[mode].bread].length - 1
              ].path
            },
            mode
          );
        } else {
          if (mode === "personData") {
            this.personData();
          } else {
            this.publicData();
          }
        }
      })
      .catch(err => {});
  };

  // 下载
  download = () => {
    let { tab } = this.state;
    if (
      !this.state[download[tab]] ||
      (this.state[download[tab]] && !this.state[perPub[tab]].length)
    )
      return;
    this.setState({
      [download[tab]]: false
    });
    handleFetchPostJson(api.downloadfile, {
      file_list: this.state[perPub[tab]]
    })
      .then(res => {
        if (res.data.code === 2000) {
          location.href = res.data.file_path;
        } else {
          message.error("下载失败，请重新下载！");
        }
        this.setState({
          [download[tab]]: true
        });
      })
      .catch(err => {});
  };

  // 关闭预览弹框
  close = () => {
    this.setState({
      preview: false
    });
  };

  //显示上传文件
  showUpload = () => {
    if (!this.state.admin && this.state.tab) return;
    let homeDir = this.state.tab
      ? this.state.pubBreadcrumb.length != 1
        ? false
        : true
      : this.state.perBreadcrumb.length != 1
      ? false
      : true;
    this.setState({
      upload: true,
      createUpload: true,
      homeDir: homeDir,
      uploadPath: this.state.tab ? this.state.pubPath : this.state.perPath
    });
  };
  //隐藏上传文件框
  closeUpload = () => {
    this.setState({
      upload: false
    });
  };
  render() {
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
    // 设置rowSelection
    const rowSelection = {
      onChange: this.onSelectChange,
      getCheckboxProps: record => ({
        disabled: record.type === "directory",
        type: record.type
      }),
      selectedRowKeys: this.state[perPub[this.state.tab]]
    };

    return (
      <div className="project-data item-wrap-common">
        {/* 上传文件组件 */}
        {this.state.createUpload ? (
          <UploadFile
            upload={{
              person: this.personData,
              public: this.publicData,
              getFIleInfo: this.getFileinfo,
              close: this.closeUpload,
              upload: this.state.upload,
              uploadPath: this.state.uploadPath,
              tab: this.state.tab,
              homeDir: this.state.homeDir
            }}
          />
        ) : (
          ""
        )}
        {/* 文件预览组件 */}
        {this.state.preview ? (
          <PreviewInfo
            preview={{ path: this.state.previewPath, close: this.close }}
          />
        ) : (
          ""
        )}
        {/* {this.state.copyMove ? <CopyMove options={{alert: this.sureCancel, title: '复制到'}} />: ''} */}
        <div className="top">
          <div className="title">
            <span className="title-item1">项目中心</span>
            <span className="title-item2">/</span>
            <span className="title-item3">项目数据</span>
          </div>
        </div>
        <div className="content">
          {/* 个人数据、公共数据tab */}
          <div className="tab">
            <div
              onClick={() => this.tabFn(0)}
              className={`tab-item1${!this.state.tab ? " active" : ""}`}
            >
              个人数据
            </div>
            <div
              onClick={() => this.tabFn(1)}
              className={`${this.state.tab ? " active" : ""}`}
            >
              公共数据
            </div>
          </div>
          {/* 个人数据 */}
          <div className={`personal${!this.state.tab ? " show" : " hide"}`}>
            <div className="personal-tool">
              <ul className="personal-tool-btn">
                <li
                  onClick={this.showUpload}
                  className="personal-tool-btn-item1 personal-active-bg"
                >
                  <div className="personal-upload"></div>
                  <span>上传</span>
                </li>
                <li
                  onClick={this.add}
                  className="personal-tool-btn-item2 personal-active-border"
                >
                  <div className="personal-folder personal-folder-active"></div>
                  <span>新建文件夹</span>
                </li>
                <li
                  className={`personal-tool-btn-item3${
                    this.state.perEditKey.length
                      ? " personal-active-border"
                      : ""
                  }`}
                  onClick={this.download}
                >
                  <div
                    className={`personal-download${
                      this.state.perEditKey.length
                        ? " personal-download-active"
                        : ""
                    }`}
                  ></div>
                  <span>下载</span>
                </li>
                <li
                  style={{ border: "none" }}
                  // onClick={this.multipleDelete}
                  // className={`personal-tool-btn-item4${
                  //   this.state.perEditKey.length
                  //     ? " personal-active-border"
                  //     : ""
                  // }`}
                >
                  <Popconfirm
                    placement="top"
                    title="确定要删除？"
                    okText="确定"
                    cancelText="取消"
                    onConfirm={this.multipleDelete}
                    disabled={this.state.perEditKey.length ? false : true}
                  >
                    <div
                      className={`personal-tool-btn-pop${
                        this.state.perEditKey.length
                          ? " personal-active-border"
                          : ""
                      }`}
                      // style={{
                      //   display: "flex",
                      //   justifyContent: "center",
                      //   alignItems: "center",
                      //   height: 36,
                      //   borderRadius: 2,
                      //   marginRight: 0,
                      //   border: "1px solid #d7d8da"
                      // }}
                    >
                      <div
                        className={`personal-delete${
                          this.state.perEditKey.length
                            ? " personal-delete-active"
                            : ""
                        }`}
                      ></div>
                      <span>删除</span>
                    </div>
                  </Popconfirm>
                </li>
                <li
                  className={`personal-tool-btn-item5${
                    false && this.state.perEditKey.length
                      ? " personal-active-border"
                      : ""
                  }`}
                >
                  <div
                    className={`personal-copy${
                      false && this.state.perEditKey.length
                        ? " personal-copy-active"
                        : ""
                    }`}
                  ></div>
                  <span>复制到</span>
                </li>
                <li
                  className={`personal-tool-btn-item6${
                    false && this.state.perEditKey.length
                      ? " personal-active-border"
                      : ""
                  }`}
                >
                  <div
                    className={`personal-move${
                      false && this.state.perEditKey.length
                        ? " personal-move-active"
                        : ""
                    }`}
                  ></div>
                  <span>移动到</span>
                </li>
              </ul>
              <div className="personal-tool-search">
                <Search
                  placeholder="搜索"
                  className="personal-tool-search-item"
                />
              </div>
            </div>
            {/* Breadcrumb面包屑 */}
            <div className="breadcrumb">
              <Breadcrumb separator=">">
                {this.state.perBreadcrumb.map((item, index) => (
                  <Breadcrumb.Item
                    key={item}
                    onClick={() => this.breadcrumbFn("personData", index)}
                    className={`${
                      this.state.perBreadcrumb.length == 1 ||
                      this.state.perBreadcrumb.length - 1 == index
                        ? ""
                        : "breadcrumb-hover"
                    }`}
                  >
                    {item.fname}
                    {/* {index ? item.substr(item.lastIndexOf("/") + 1) : item} */}
                  </Breadcrumb.Item>
                ))}
              </Breadcrumb>
            </div>
            {/* 表格 */}
            <div>
              <EditableContext.Provider value={this.props.form}>
                <Table
                  loading={this.state.perLoading}
                  components={components}
                  rowSelection={rowSelection}
                  dataSource={this.state.personData}
                  columns={columns}
                  pagination={false}
                  onChange={this.tableSorterFn}
                />
              </EditableContext.Provider>
            </div>
          </div>
          {/* 公共数据 */}
          <div className={`personal${this.state.tab ? " show" : " hide"}`}>
            <div className="personal-tool">
              <ul className="personal-tool-btn">
                <li
                  onClick={this.showUpload}
                  className={`personal-tool-btn-item1${
                    this.state.admin ? " personal-active-bg" : ""
                  }`}
                >
                  <div className="personal-upload"></div>
                  <span>上传</span>
                </li>
                <li
                  className={`personal-tool-btn-item2${
                    this.state.admin ? " personal-active-border" : ""
                  }`}
                  onClick={this.add}
                >
                  <div
                    className={`personal-folder${
                      this.state.admin ? " personal-folder-active" : ""
                    }`}
                  ></div>
                  <span>新建文件夹</span>
                </li>
                <li
                  className={`personal-tool-btn-item3${
                    this.state.pubEditKey.length
                      ? " personal-active-border"
                      : ""
                  }`}
                  onClick={this.download}
                >
                  <div
                    className={`personal-download${
                      this.state.pubEditKey.length
                        ? " personal-download-active"
                        : ""
                    }`}
                  ></div>
                  <span>下载</span>
                </li>
                <li
                  style={{ border: "none" }}
                  // onClick={this.multipleDelete}
                  // className={`personal-tool-btn-item4${
                  //   this.state.pubEditKey.length && this.state.admin
                  //     ? " personal-active-border"
                  //     : ""
                  // }`}
                >
                  <Popconfirm
                    placement="top"
                    title="确定要删除？"
                    okText="是"
                    cancelText="否"
                    onConfirm={this.multipleDelete}
                    disabled={
                      this.state.pubEditKey.length && this.state.admin
                        ? false
                        : true
                    }
                  >
                    <div
                      className={`personal-tool-btn-pop${
                        this.state.pubEditKey.length && this.state.admin
                          ? " personal-active-border"
                          : ""
                      }`}
                    >
                      <div
                        className={`personal-delete${
                          this.state.pubEditKey.length && this.state.admin
                            ? " personal-delete-active"
                            : ""
                        }`}
                      ></div>
                      <span>删除</span>
                    </div>
                  </Popconfirm>
                </li>
                <li
                  className={`personal-tool-btn-item5${
                    this.state.pubEditKey.length && this.state.admin
                      ? " personal-active-border"
                      : ""
                  }`}
                >
                  <div
                    className={`personal-copy${
                      this.state.pubEditKey.length && this.state.admin
                        ? " personal-copy-active"
                        : ""
                    }`}
                  ></div>
                  <span>复制到</span>
                </li>
                <li
                  className={`personal-tool-btn-item6${
                    this.state.pubEditKey.length && this.state.admin
                      ? " personal-active-border"
                      : ""
                  }`}
                >
                  <div
                    className={`personal-move${
                      this.state.pubEditKey.length && this.state.admin
                        ? " personal-move-active"
                        : ""
                    }`}
                  ></div>
                  <span>移动到</span>
                </li>
              </ul>
              <div className="personal-tool-search">
                <Search
                  placeholder="搜索"
                  className="personal-tool-search-item"
                />
              </div>
            </div>
            {/* Breadcrumb面包屑 */}
            <div className="breadcrumb">
              <Breadcrumb separator=">">
                {this.state.pubBreadcrumb.map((item, index) => (
                  <Breadcrumb.Item
                    key={item}
                    onClick={() => this.breadcrumbFn("publicData", index)}
                    className={`${
                      this.state.pubBreadcrumb.length == 1 ||
                      this.state.pubBreadcrumb.length - 1 == index
                        ? ""
                        : "breadcrumb-hover"
                    }`}
                  >
                    {item.fname}
                    {/* {index ? item.substr(item.lastIndexOf("/") + 1) : item} */}
                  </Breadcrumb.Item>
                ))}
              </Breadcrumb>
            </div>
            {/* 表格 */}
            <div>
              <EditableContext.Provider value={this.props.form}>
                <Table
                  loading={this.state.pubLoading}
                  components={components}
                  rowSelection={rowSelection}
                  dataSource={this.state.publicData}
                  columns={[
                    ...columns.filter(item => item.dataIndex !== "user")
                  ]}
                  pagination={false}
                  onChange={this.tableSorterFn}
                />
              </EditableContext.Provider>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
const EditableFormTable = Form.create()(EditableTable);
export default class ProjectData extends Component {
  render() {
    return (
      <div>
        <EditableFormTable />
      </div>
    );
  }
}
