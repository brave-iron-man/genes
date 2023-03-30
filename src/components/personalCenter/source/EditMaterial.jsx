import React from "react";
import { Select, Input, Radio, Modal, Table, Upload, message } from "antd";
import { IconFontSymbol } from "../../common/IconFontComponent";
import {
  handleFetchGet,
  handleFetchPostJson,
  handleFetchPatch
} from "../../../request/request";
import { history } from "../../../App";
import Zmage from "react-zmage";
import "../../../style/sourceMaterial";

const { Option } = Select;
const { TextArea } = Input;

class EditMaterial extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      pageType: "",
      type: "",
      imageId: "",
      name: "",
      title: "",
      is_show: true,
      link_type: this.props.location.state.type === "mobile" ? "video" : "plot",
      link_type_backend:
        this.props.location.state.type === "mobile" ? "video" : "plot",
      link: "",
      link_backend: "",
      link_intro: "",
      banner_link: "",
      link_url_visible: false,
      dataSource: [],
      dataSource_origin: []
    };
  }

  componentDidMount() {
    const state = this.props.location.state;
    this.setState({
      pageType: state.pageType,
      type: state.type
    });
    if (state.imageId) {
      this.state.imageId = state.imageId;
      handleFetchGet(`banner/banner_info/?id=${state.imageId}`).then(res => {
        if (res.data.code === 2000) {
          const banner_info = res.data.banner_info;
          this.setState({
            name: banner_info.name,
            title: banner_info.title,
            is_show: banner_info.is_show,
            link_type: banner_info.link_type,
            link_type_backend: banner_info.link_type,
            link: banner_info.link,
            link_backend: banner_info.link,
            banner_link: banner_info.banner_link
          });
          this.getLinkUrl(
            banner_info.link_type,
            state.pageType,
            banner_info.link
          );
        }
      });
    } else {
      this.getLinkUrl(this.state.link_type, state.pageType, this.state.link);
    }
  }

  getLinkUrl = (link_type, pageType, link) => {
    handleFetchPostJson("banner/link/", {
      link_type: link_type
    }).then(res => {
      if (res.data.code === 2000) {
        const link_list = res.data.link_list;
        if (pageType == "add") {
          link_list.forEach((item, index) => {
            item.key = index;
            if (index == 0) {
              item.select = true;
            } else {
              item.select = false;
            }
          });
          this.setState({
            link: link_list[0].name,
            link_intro: link_list[0].intro
          });
        } else {
          let link_intro = "";
          link_list.forEach((item, index) => {
            item.key = index;
            if (link == item.name) {
              item.select = true;
            } else {
              item.select = false;
            }
            if (item.name == link) {
              link_intro = item.intro;
            }
          });
          this.setState({
            link_intro: link_intro
          });
        }
        this.setState({
          dataSource: link_list,
          dataSource_origin: link_list
        });
      }
    });
  };

  selectUrl = () => {
    this.setState({
      link_url_visible: true
    });
  };

  handleOkUrl = () => {
    this.setState({
      link_url_visible: false
    });
  };

  handleCancelUrl = () => {
    this.setState({
      link_url_visible: false
    });
  };

  inputName = e => {
    this.setState({
      name: e.target.value
    });
  };

  textAreaTitle = e => {
    this.setState({
      title: e.target.value
    });
  };

  showChange = e => {
    this.setState({
      is_show: e.target.value
    });
  };

  handleChange = value => {
    this.setState({
      link_type: value
    });
    this.getLinkUrl(value, this.state.pageType, this.state.link_backend);
  };

  addImage = () => {
    const { type, title, name, is_show, link_type, link, banner_link } =
      this.state;
    const param = {
      type: type,
      title: title,
      name: name,
      is_show: is_show,
      link_type: link_type,
      link: link,
      banner_link: banner_link
    };
    // if (name == "") {
    //   message.warning("请输入图片名称");
    //   return false;
    // }
    // if (title == "") {
    //   message.warning("请输入图片描述");
    //   return false;
    // }
    if (link == "") {
      message.warning("请选择跳转链接");
      return false;
    }
    if (banner_link == "") {
      message.warning("请上传图片");
      return false;
    }
    handleFetchPostJson("banner/banner/", param).then(res => {
      if (res.data.code === 2000) {
        history.replace({
          pathname: "/backend/source/sourceMaterial",
          state: {
            type: this.state.type
          }
        });
      } else {
        message.error("提交失败");
      }
    });
  };

  editImage = () => {
    const {
      type,
      title,
      name,
      is_show,
      link_type,
      link,
      banner_link,
      imageId
    } = this.state;
    const param = {
      type: type,
      title: title,
      name: name,
      is_show: is_show,
      link_type: link_type,
      link: link,
      banner_link: banner_link,
      id: imageId
    };
    // if (name == "") {
    //   message.warning("请输入图片名称");
    //   return false;
    // }
    // if (title == "") {
    //   message.warning("请输入图片描述");
    //   return false;
    // }
    if (this.state.link_intro == "") {
      message.warning("请选择跳转链接");
      return false;
    }
    if (banner_link == "") {
      message.warning("请上传图片");
      return false;
    }
    handleFetchPatch("banner/banner/", param).then(res => {
      if (res.data.code === 2000) {
        history.replace({
          pathname: "/backend/source/sourceMaterial",
          state: {
            type: this.state.type
          }
        });
      } else {
        message.error("编辑失败");
      }
    });
  };

  onChange = value => {
    const { dataSource } = this.state;
    let link_intro = "",
      link = "";
    dataSource.forEach(item => {
      if (value == item.name) {
        item.select = true;
        link = item.name;
        link_intro = item.intro;
      } else {
        item.select = false;
      }
    });
    this.setState({
      dataSource: dataSource,
      link_intro: link_intro,
      link: link
    });
  };

  uploadImage = formData => {
    handleFetchPostJson("banner/img", formData).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          banner_link: res.data.banner
        });
      } else {
        message.error("上传失败");
      }
    });
  };

  deleteImage = () => {
    this.setState({
      banner_link: ""
    });
  };

  cancelClick = () => {
    history.replace({
      pathname: "/backend/source/sourceMaterial",
      state: {
        type: this.state.type
      }
    });
  };

  inputChange = value => {
    const dataSource_origin = this.state.dataSource_origin,
      result = [];
    let link_intro = "",
      link = "";
    dataSource_origin.forEach((item, index) => {
      if (item.intro.search(value) != -1) {
        let obj = {};
        obj.intro = item.intro;
        obj.name = item.name;
        obj.key = index;
        result.push(obj);
      }
    });

    result.forEach((item, index) => {
      item.select = index == 0 ? true : false;
      if (index == 0) {
        link_intro = item.intro;
        link = item.name;
      }
    });
    this.setState({
      dataSource: result,
      link_intro: link_intro,
      link: link
    });
  };

  render() {
    const columns = [
      {
        title: "名称",
        dataIndex: "intro",
        key: "intro",
        render: (text, record) => {
          return (
            <div>
              <Radio
                onChange={() => this.onChange(record.name)}
                checked={record.select}
              >
                {text}
              </Radio>
            </div>
          );
        }
      }
    ];

    const props = {
      name: "avatar",
      showUploadList: false,
      accept: "image/jpeg, image/png, image/jpg, image/webp",
      customRequest: config => {
        const formData = new FormData();
        formData.append("banner_img", config.file);
        formData.append("banner_type", this.state.type);
        this.uploadImage(formData);
      }
    };
    return (
      <div className="source-container">
        <Modal
          title={<div style={{ textAlign: "center" }}>选择链接</div>}
          visible={this.state.link_url_visible}
          onOk={this.handleOkUrl}
          okText="确定"
          cancelText="取消"
          onCancel={this.handleCancelUrl}
        >
          <div className="search-modal-container">
            <span>搜索: </span>
            <Input
              placeholder="请输入"
              onChange={e => this.inputChange(e.target.value)}
            />
          </div>

          <div style={{ height: "300px", overflow: "auto" }}>
            <Table
              dataSource={this.state.dataSource}
              columns={columns}
              bordered
              pagination={false}
            />
          </div>
        </Modal>
        <div className="top-title">
          <span>素材中心</span>
          <span>/</span>
          <span>上传图片</span>
          <span>/</span>
          <span className="third-span">
            {this.state.pageType == "edit" ? "编辑" : "新增"}
          </span>
        </div>
        <div className="border-container"></div>
        <div className="form-container">
          <div className="form-details align-items-container">
            <div className="left-label">图片名称</div>
            <div className="right-elements input-element">
              <Input
                placeholder="请输入图片的名称"
                onChange={this.inputName}
                value={this.state.name}
              />
            </div>
          </div>
          <div className="form-details">
            <div className="left-label">图片描述</div>
            <div className="right-elements input-element">
              <TextArea
                rows={4}
                placeholder="请描述图片的具体内容"
                onChange={this.textAreaTitle}
                value={this.state.title}
              />
            </div>
          </div>
          <div className="form-details align-items-container">
            <div className="left-label">图片显示</div>
            <div className="right-elements input-element">
              <Radio.Group
                value={this.state.is_show}
                onChange={this.showChange}
              >
                <Radio value={true}>显示</Radio>
                <Radio value={false}>隐藏</Radio>
              </Radio.Group>
            </div>
          </div>
          <div className="form-details align-items-container">
            <div className="left-label">链接类型</div>
            <div className="right-elements">
              <Select
                value={this.state.link_type}
                style={{ width: 242 }}
                onChange={this.handleChange}
              >
                {this.state.type !== "mobile" && (
                  <Option value="plot">云图汇</Option>
                )}
                {this.state.type !== "mobile" && (
                  <Option value="analysis">云分析</Option>
                )}
                <Option value="video">单个视频</Option>
                <Option value="subject">专题视频</Option>
              </Select>
            </div>
          </div>

          <div className="form-details align-items-container">
            <div className="left-label">跳转链接</div>
            <div
              className="right-elements input-element"
              style={{ width: "450px" }}
            >
              <Input
                placeholder="访问链接或者视频ID"
                disabled
                value={this.state.link_intro}
              />
              <div className="right-button" onClick={this.selectUrl}>
                选择
              </div>
            </div>
          </div>

          <div className="form-details">
            <div className="left-label">图片上传</div>
            <div className="right-elements">
              (格式jpeg、png、webp，文件大小≤3MB，尺寸
              {this.state.type == "college"
                ? "1920*536"
                : this.state.type == "mobile"
                ? "686*216"
                : this.state.type == "plot"
                ? "1656*350"
                : "无"}
              )
            </div>
          </div>
          <div className="form-details" style={{ paddingTop: "5px" }}>
            <div className="right-elements">
              {this.state.banner_link == "" ? (
                <Upload className="add-button" {...props}>
                  <IconFontSymbol
                    style={{
                      height: "12px",
                      width: "12px",
                      marginRight: "5px"
                    }}
                    icon="icon-image1"
                  />
                  选择图片
                </Upload>
              ) : (
                <div className="image-container-other">
                  <Zmage src={this.state.banner_link} />
                  <div className="edit-icon" onClick={this.deleteImage}>
                    删除
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="edit-page-button">
            {this.state.pageType == "add" ? (
              <div style={{ display: "flex" }}>
                <div className="button" onClick={this.addImage}>
                  保存
                </div>
                <div className="button" onClick={this.cancelClick}>
                  取消
                </div>
              </div>
            ) : (
              <div style={{ display: "flex" }}>
                <div className="button" onClick={this.editImage}>
                  保存
                </div>
                <div className="button" onClick={this.cancelClick}>
                  取消
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default EditMaterial;
