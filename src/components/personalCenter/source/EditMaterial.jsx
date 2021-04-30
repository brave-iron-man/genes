import React from "react";
import { Select, Input, Radio, Modal, Table } from "antd";
import { IconFontSymbol } from "../../common/IconFontComponent";
import "../../../style/sourceMaterial";

const { Option } = Select;
const { TextArea } = Input;

class EditMaterial extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      pageType: "",
      link_visible: false,
      link_url_visible: false,
      image_visible: false,
      dataSource: [
        {
          key: "1",
          video_name: "2021微生物组直播课-云分析1",
          select: true,
          video_url:
            "https://www.genescloud.cn/cloudClassroom/video/single/6c9ddcaa7a5347b99aca501705 18e421"
        },
        {
          key: "2",
          video_name: "2021微生物组直播课-云分析2",
          select: false,
          video_url:
            "https://www.genescloud.cn/cloudClassroom/video/single/6c9ddcaa7a5347b99aca501705 18e421"
        },
        {
          key: "3",
          video_name: "2021微生物组直播课-云分析3",
          select: false,
          video_url:
            "https://www.genescloud.cn/cloudClassroom/video/single/6c9ddcaa7a5347b99aca501705 18e421"
        }
      ]
    };
  }

  componentDidMount() {
    this.setState({
      pageType: this.props.location.state.pageType
    });
  }

  addType = () => {
    this.setState({
      link_visible: true
    });
  };

  handleOk = () => {
    this.setState({
      link_visible: false
    });
  };

  handleCancel = () => {
    this.setState({
      link_visible: false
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

  uploadImage = () => {
    this.setState({
      image_visible: true
    });
  };

  handleOkImage = () => {
    this.setState({
      image_visible: false
    });
  };

  handleCancelImage = () => {
    this.setState({
      image_visible: false
    });
  };

  onChange = value => {
    const { dataSource } = this.state;
    dataSource.forEach(item => {
      if (value == item.video_name) {
        item.select = true;
      } else {
        item.select = false;
      }
    });
    this.setState({
      dataSource: dataSource
    });
  };

  render() {
    const columns = [
      {
        title: "视频名称",
        dataIndex: "video_name",
        key: "video_name",
        width: "40%",
        render: (text, record) => {
          return (
            <div>
              <Radio
                onChange={() => this.onChange(record.video_name)}
                checked={record.select}
              >
                {text}
              </Radio>
            </div>
          );
        }
      },
      {
        title: "链接",
        dataIndex: "video_url",
        key: "video_url",
        ellipsis: true,
        width: "60%"
      }
    ];
    return (
      <div className="source-container">
        <Modal
          title={<div style={{ textAlign: "center" }}>添加链接名称</div>}
          visible={this.state.link_visible}
          onOk={this.handleOk}
          okText="确定"
          cancelText="取消"
          onCancel={this.handleCancel}
        >
          <p style={{ marginBottom: "10px" }}>类型名称</p>
          <Input placeholder="请输入" />
        </Modal>

        <Modal
          title={<div style={{ textAlign: "center" }}>选择链接</div>}
          visible={this.state.link_url_visible}
          onOk={this.handleOkUrl}
          okText="确定"
          cancelText="取消"
          onCancel={this.handleCancelUrl}
          width={900}
        >
          <Table
            dataSource={this.state.dataSource}
            columns={columns}
            bordered
            pagination={false}
          />
        </Modal>

        <Modal
          title={<div style={{ textAlign: "center" }}>上传封面</div>}
          visible={this.state.image_visible}
          onOk={this.handleOkImage}
          okText="确定"
          cancelText="取消"
          onCancel={this.handleCancelImage}
          width={800}
        >
          <div className="image-preview-container">
            <div className="top-content">
              <div className="left-image"></div>
              <div className="middle-border"></div>
              <div className="right-image">
                <div className="right-image-title">封面预览</div>
                <div className="right-image-bottom"></div>
              </div>
            </div>
            <div className="button-container">
              <div className="button">上传封面</div>
            </div>
            <div className="bottom-text">
              当前图片尺寸 597*323，不允许上传，最低尺寸为686*216。
            </div>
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
              <Input placeholder="请输入图片的名称" />
            </div>
          </div>
          <div className="form-details">
            <div className="left-label">图片描述</div>
            <div className="right-elements input-element">
              <TextArea rows={4} placeholder="请描述图片的具体内容" />
            </div>
          </div>
          <div className="form-details align-items-container">
            <div className="left-label">图片显示</div>
            <div className="right-elements input-element">
              <Radio.Group>
                <Radio value={1}>显示</Radio>
                <Radio value={2}>隐藏</Radio>
              </Radio.Group>
            </div>
          </div>
          <div className="form-details align-items-container">
            <div className="left-label">链接类型</div>
            <div className="right-elements">
              <Select
                defaultValue="1"
                style={{ width: 242 }}
                onChange={this.handleChange}
              >
                <Option value="1">基因云小程序banner</Option>
              </Select>
              <div className="right-button" onClick={this.addType}>
                +添加
              </div>
            </div>
          </div>

          <div className="form-details align-items-container">
            <div className="left-label">跳转链接</div>
            <div
              className="right-elements input-element"
              style={{ width: "450px" }}
            >
              <Input placeholder="访问链接或者视频ID" />
              <div className="right-button" onClick={this.selectUrl}>
                选择
              </div>
            </div>
          </div>

          <div className="form-details">
            <div className="left-label">图片上传</div>
            <div className="right-elements">
              (格式jpeg、png，文件大小≤3MB，建议尺寸≥1372*432，最低尺寸≥686*216)
            </div>
          </div>
          <div className="form-details" style={{ paddingTop: "5px" }}>
            <div className="right-elements">
              <div className="add-button" onClick={this.uploadImage}>
                <IconFontSymbol
                  style={{ height: "12px", width: "12px", marginRight: "5px" }}
                  icon="icon-image1"
                />
                选择图片
              </div>
            </div>
          </div>

          <div className="edit-page-button">
            <div className="button">新增图片</div>
          </div>
        </div>
      </div>
    );
  }
}

export default EditMaterial;
