import React, { Component } from "react";
import { Collapse, Icon, Table } from "antd";
import "../../style/printPreview";

const { Panel } = Collapse;
const customPanelStyle = {
  border: 0,
  overflow: "hidden",
  fontSize: "14px",
  fontFamily: "PingFang-SC-Bold,PingFang-SC",
  fontWeight: "bold",
  color: "rgba(0,0,0,0.6)",
  width: "99%"
};

class PrintPreview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      first_data: [
        {
          name: "项目编号",
          detail: "PJXXXXXX"
        },
        {
          name: "项目名称",
          detail: "qwssahsah"
        },
        {
          name: "项目类别",
          detail: "微生物群落多样性组成谱研究"
        },
        {
          name: "项目描述",
          detail: "土壤微生物多样性分析"
        },
        {
          name: "项目类型",
          detail: "标准生物信息分析"
        },
        {
          name: "完成日期",
          detail: "2019-01-05"
        }
      ],
      projectColumns: [
        {
          title: "name",
          dataIndex: "name"
        },
        {
          title: "detail",
          dataIndex: "detail"
        }
      ],
      contentArr: [],
      titleArr: [],
      titleData: [
        {
          title: "2.1 生物学信息分析",
          key: "first_node",
          children: [
            {
              title: "原始双端测序数据",
              key: "first_node_one_one"
            },
            {
              title: "序列去噪或聚类",
              key: "first_node_one"
            },
            // {
            //   title: "DADA2序列去噪",
            //   key: "first_node_two"
            // },
            // {
            //   title: "序列长度分布统计",
            //   key: "first_node_three"
            // },
            {
              title: "物种分类学注释",
              key: "first_node_four"
            },
            {
              title: "构建系统发育树",
              key: "first_node_five"
            },
            {
              title: "ASV/OTU表抽平",
              key: "first_node_six"
            }
          ]
        },
        {
          title: "2.2 物种组成分析",
          key: "second_node",
          children: [
            {
              title: "分类单元数统计",
              key: "second_node_one"
            },
            {
              title: "分类学组成分析",
              key: "second_node_two"
            },
            {
              title: "分类等级树图",
              key: "second_node_three"
            },
            {
              title: "GraPhlAn可视化展示",
              key: "second_node_four"
            },
            {
              title: "Krona交互示展示",
              key: "second_node_five"
            }
          ]
        },
        {
          title: "2.3 Alpha多样性分析",
          key: "third_node",
          children: [
            {
              title: "Alpha多样性指数",
              key: "third_node_one"
            },
            {
              title: "稀疏曲线",
              key: "third_node_two"
            },
            {
              title: "物种积累曲线",
              key: "third_node_three"
            },
            {
              title: "丰度等级曲线",
              key: "third_node_four"
            }
          ]
        },
        {
          title: "2.4 Beta多样性分析",
          key: "fourth_node",
          children: [
            {
              title: "距离矩阵与PCoA分析",
              key: "fourth_node_one"
            },
            {
              title: "NMDS分析",
              key: "fourth_node_two"
            },
            {
              title: "UPGMA聚类分析",
              key: "fourth_node_three"
            },
            {
              title: "组间差异显著性分析",
              key: "fourth_node_four"
            },
            {
              title: "Adonis差异分析",
              key: "fourth_node_five"
            }
          ]
        },
        {
          title: "2.5 物种差异分析与标志物种",
          key: "fifth_node",
          children: [
            {
              title: "ASV/OTU韦恩图",
              key: "fifth_node_one"
            },
            {
              title: "物种组成热图",
              key: "fifth_node_two"
            },
            {
              title: "PCA分析",
              key: "fifth_node_three"
            },
            {
              title: "MetagenomeSeq分析",
              key: "fifth_node_four"
            },
            {
              title: "LEfSe分析",
              key: "fifth_node_five"
            },
            {
              title: "OPLS-DA分析",
              key: "fifth_node_six"
            },
            {
              title: " 随机森林分析",
              key: "fifth_node_seven"
            }
          ]
        },
        {
          title: "2.6 关联网络分析",
          key: "sixth_node",
          children: [
            {
              title: "关联网络的构建",
              key: "sixth_node_one"
            },
            {
              title: "拓扑指数与hubs物种",
              key: "sixth_node_two"
            },
            {
              title: "优势物种子网络展示",
              key: "sixth_node_three"
            },
            {
              title: "MetagenomeSeq分析",
              key: "sixth_node_four"
            }
          ]
        },
        {
          title: "2.7 功能潜能预测",
          key: "seventh_node",
          children: [
            {
              title: "PICRUSt2分析",
              key: "seventh_node_one"
            },
            {
              title: "功能单元PCoA分析",
              key: "seventh_node_two"
            },
            {
              title: "代谢通路统计",
              key: "seventh_node_three"
            },
            {
              title: "代谢通路差异分析",
              key: "seventh_node_four"
            },
            {
              title: "差异通路的物种组成",
              key: "seventh_node_five"
            }
          ]
        }
      ]
    };
  }

  componentDidMount() {
    const that = this;
    const { contentArr, titleArr } = this.state;
    window.onscroll = function() {
      that.scrollHandle();
    };
    for (let i = 0; i < 30; i++) {
      let items = {};
      let items_title = {};
      items["key"] = "key" + i;
      items["name"] = "name" + i;
      items_title["key"] = "key" + i;
      items_title["name"] = "name" + i;
      items_title["color"] = "#000000";
      contentArr.push(items);
      titleArr.push(items_title);
    }
    this.setState(
      {
        contentArr: contentArr,
        titleArr: titleArr
      },
      () => {
        const nodeList = document.querySelectorAll(".left-contents > p");
        const nodeListId = [];
        nodeList.forEach(item => {
          nodeListId.push(item.getAttribute("id"));
        });
        this.state.nodeListId = nodeListId;
      }
    );
  }

  scrollHandle() {
    const rightContents = document.querySelector(".right-contents");
    if (rightContents !== null) {
      const scrollY = window.scrollY;
      // if (scrollY > 0) {
      //   rightContents.style.transition = "top 0.5s";
      //   rightContents.style.top = 0;
      // } else {
      //   rightContents.style.transition = "top 0.25s";
      //   rightContents.style.top = "94px";
      // }

      let nodeListId = this.state.nodeListId;
      let titleArr = this.state.titleArr;
      this.state.scrollY = scrollY;

      for (let i = 0; i < nodeListId.length; i++) {
        let nodes = document.querySelector(`#${nodeListId[i]}`);
        if (
          Number.parseInt(nodes.offsetTop) - scrollY < 600 &&
          Number.parseInt(nodes.offsetTop) - scrollY >= 0
        ) {
          for (let j = 0; j < titleArr.length; j++) {
            if (i === j) {
              titleArr[j]["color"] = "#1D6AF2";
            } else {
              titleArr[j]["color"] = "#000000";
            }
          }
          this.setState({
            titleArr: titleArr
          });
        }
      }
    }
  }

  scrollClick = value => {
    const nodeItem = document.querySelector(`#${value}`);
    window.scrollTo({
      top: nodeItem.offsetTop - 94,
      behavior: "smooth"
    });
  };

  collapseChange = key => {
    console.log(key);
  };

  render() {
    const { titleData, projectColumns, first_data } = this.state;
    return (
      <div className="print-preview-container" id="print-preview-container">
        <div className="top-title">微生物群落多样性组成谱研究报告</div>
        <div className="top-height"></div>
        <div className="body-content">
          <div className="content-container">
            <div className="left-contents">
              {/* {this.state.contentArr.map(item => {
                return (
                  <p key={item.key} id={item.key}>
                    {item.name}
                  </p>
                );
              })} */}
              <div className="left-detail-container">
                <div className="title-tips">1.项目整体流程概况</div>
                <div className="details-contents">
                  <div className="details-contents-title">项目信息</div>
                  <div className="details-contents-body">
                    <Table
                      columns={projectColumns}
                      dataSource={first_data}
                      bordered
                      pagination={false}
                      showHeader={false}
                      rowKey={(record, index) => `tableKey${index}`}
                    />
                  </div>
                </div>
                <div className="details-contents">
                  <div className="details-contents-title">分析流程</div>
                  <div className="details-contents-body">
                    <p>
                      1)
                      首先对高通量测序的原始下机数据根据序列质量进行初步筛查；对问题样本进行重测、补测。
                    </p>
                    <p>
                      2)
                      通过质量初筛的原始序列按照index和Barcode信息，进行文库和样本划分，并去除barcode序列。
                    </p>
                    <p>
                      3) 按照QIIME2
                      dada2分析流程或Vsearch软件的分析流程进行序列去噪或OTU聚类。
                    </p>
                    <p>
                      4)
                      对各样本(组)在不同物种分类学水平的具体组成进行展示，了解整体概况。
                    </p>
                    <p>
                      5)
                      根据ASV/OTU在不同样本中的分布，评估每个样本的Alpha多样性水平，并通过稀疏曲线反映测序深度是否合适。
                    </p>
                    <p>
                      6)
                      在ASV/OTU层面，计算各样本的距离矩阵，并通过多种非监督的排序、聚类手段，结合相应统计学检验方法，衡量不同样本(组)间的beta多样性差异
                      及差异显著性。
                    </p>
                    <p>
                      7)
                      在物种分类学组成层面，通过各种非监督、监督的排序、聚类和建模手段，结合相应统计学检验方法，进一步衡量不同样本(组)间的物种丰度组成差异，
                      并尝试寻找标志物种。
                    </p>
                    <p>
                      8)
                      根据物种在各样本中的组成分布，构建关联网络，计算拓扑指数，并尝试找出关键物种。
                    </p>
                    <p>
                      9) 根据16S rRNA、18S
                      rRNA和ITS基因测序结果，还可预测样本的菌群代谢功能，找出差异通路，并获得特定通路的物种组成。
                    </p>
                    <p>
                      10)
                      在以上结果的基础上，绘制具备论文发表水准的图表，并进行统计检验分析，分析结果文档可参见附录。
                    </p>
                    <div className="image-container">
                      <img
                        src={require("../../image/result.9b78c5ac.png")}
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="left-detail-container">
                <div className="title-tips">2.项目分析结果</div>
                <div className="details-contents">
                  <div className="details-contents-title">生物学信息分析</div>
                  <div className="details-contents-body">
                    <div className="details-contents-body-title">
                      原始双端测序数据
                    </div>
                    <div className="details-contents-body-contents">
                      <p>
                        本项目采用Illumina
                        MiSeq/NovaSeq平台对群落DNA片段进行双端
                        (Paired-end)测序。
                        测序原始数据以FASTQ格式保存(即R1.fastq和R2.fastq，Read
                        1和Read 2序列一一配对)。
                        FASTQ是一种存储序列信息的特定文本格式，推荐用Notepad++等文本编辑器打开.在FASTQ文件中(图1)，
                        每四行对应一条测序Read：第一行以符号“@”起始，对应于序列ID和相应的描述信息；
                        第二行为实际测得的碱基序列；第三行常常只有符号“+”；而第四行的字符串则记录了第二行序列中，
                        每个碱基所对应的测序质量(详见
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="https://en.wikipedia.org/wiki/Fastq"
                        >
                          https://en.wikipedia.org/wiki/Fastq
                        </a>
                        )
                      </p>
                      <img
                        src={require("../../image/fastq.png")}
                        style={{ width: "100%" }}
                      />
                    </div>
                  </div>

                  <div className="details-contents-body">
                    <div className="details-contents-body-title">
                      序列去噪或聚类
                    </div>
                    <div className="details-contents-body-contents">
                      <p>此步骤主要有DADA2和Vsearch两种方法可选。</p>
                      <p>
                        DADA2方法(Benjamin et al.,
                        2016)主要进行去引物，质量过滤，去噪(denoise)，拼接和去嵌合体等步骤。它不再以相似度聚类，只进行去重(dereplication)或者说相当于以100%相似度聚类。使用DADA2质控后产生的每个去重的序列称为ASVs
                        (amplicon sequence
                        variants)，或称为特征序列(对应于OTU代表序列)，而这些序列在样本中的丰度表称为特征表(对应于OTU表)。以DADA2为代表的去噪生成特征序列的方法是目前主流分析平台(QIIME2和USEARCH)所力推的。在QIIME2中有这样的一段描述“The
                        features produced by clustering methods are known as
                        operational taxonomic units (OTUs), which is Esperanto
                        for suboptimal, imprecise
                        rubbish.”，它认为以OTUs聚类为基础建立的分析方法是不理想、不准确的({" "}
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href="https://docs.qiime2.org/2019.7/tutorials/overview/"
                        >
                          https://docs.qiime2.org/2019.7/tutorials/overview/
                        </a>
                        )。因此默认选择DADA2进行分析。
                      </p>
                      <p>
                        尽管如此，以上方法目前尚未实现与所有的扩增子类型适配，因此我们依旧保留了基于OTU聚类的Vsearch
                        (Rognes et al.,
                        2016)方法作为备选。Vsearch方法主要包括去引物，拼接，质量过滤，去重，去嵌合体，聚类等步骤。Vsearch软件是专门针对独立学者Edgar开发的
                        USEARCH (Edgar et al.,
                        2011)软件所研发的一款开源的64位免费分析软件。在Vsearch文章中，作者提出该软件的聚类和去嵌合体准确率均优于USEARCH的uparse算法。功能基因项目默认选择Vsearch方法进行分析。
                      </p>
                      <p>
                        分析软件：QIIME2 (2019.4) 分析步骤：首先调用qiime
                        cutadapt
                        trim-paired切除序列的引物片段，弃去未匹配引物的序列；然后通过qiime
                        dada2
                        denoise-paired调用DADA2进行质控、去噪、拼接、去嵌合体。以上步骤针对每个文库分别进行分析。完成对所有文库的去噪后，合并ASVs特征序列和ASV表格，并去除singletons
                        ASVs (即，在全体样本中，序列总数仅为1的ASV，默认操作)。
                      </p>
                      <p>
                        通过上述去噪步骤后，对每个样本的测序量进行统计，结果如下表所示。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="right-contents" id="title-list">
              {/* {this.state.titleArr.map(item => {
                return (
                  <p
                    key={item.key}
                    style={{ color: item.color }}
                    onClick={() => {
                      this.scrollClick(item.key);
                    }}
                  >
                    {item.name}
                  </p>
                );
              })} */}

              <Collapse
                bordered={false}
                defaultActiveKey={["first_title", "second_title"]}
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={this.collapseChange}
              >
                <Panel
                  header="1. 项目整体流程概况"
                  key="first_title"
                  style={customPanelStyle}
                >
                  <div className="panel-container">
                    <div className="panel-list">
                      <p>项目信息</p>
                      <p>分析流程</p>
                    </div>
                  </div>
                </Panel>
                <Panel
                  header="2. 项目分析结果"
                  key="second_title"
                  style={customPanelStyle}
                >
                  <div className="panel-container">
                    {titleData.map((item, index) => {
                      return (
                        <div className="panel-item" key={item.key + index}>
                          <div
                            className="item-title"
                            key={item.key}
                            id={item.key}
                          >
                            {item.title}
                          </div>
                          <div className="panel-list">
                            {item.children.map(items => {
                              return (
                                <p key={items.key} id={items.key}>
                                  {items.title}
                                </p>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Panel>
              </Collapse>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default PrintPreview;
