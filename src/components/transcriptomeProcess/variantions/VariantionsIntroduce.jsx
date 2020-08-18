import React from "react";
import { IconFont } from "../../common/IconFontComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";

const VariantionsIntroduce = () => {
  return (
    <div className="analysis-container">
      <TranscriptomeHeaderComponent
        firstTitle="变异检测"
        secondTitle="变异检测分析介绍"
      />
      <div className="analysis-content">
        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>SNP</span>
          </div>
          <div className="introduce-content">
            <div>
              SNP（SingleNucleotide
              Polymorphisms）是指在基因组上由单个核苷酸变异形成的遗传标记，其数量很多，多态性丰富。SNP在CG
              序列上出现的最为频繁，而且多是C 转换为T，原因是CG 中的C
              常为甲基化的，自发地脱氨后即为胸腺嘧啶。SNP出现的原因有很多，有的是遗传背景的单核苷酸多态性，有的是建库技术上造成的突变，有的则可能是测序中读取错误。转录组中的SNP为cSNP， 指在编码区出现的SNP。
            </div>
            <div>
              SNP可对基因的翻译造成影响，对每个样本中各种类型的密码子突变的分布进行了统计，包括：frameshift
              substitution：移码替换；nonframeshift
              substitution：非移码替换；nonsynonymous
              SNV：非同义单核苷酸突变；stopgain：终止密码子增加；stoploss：终止密码子减少；synonymous
              SNV：同义单核苷酸突变；unknown：未知类型。
            </div>
            <div>Varscan 程序获取SNP位点，过滤标准为：</div>
            <div>1）SNP位点碱基Q &gt;20；</div>
            <div>2）覆盖该位点的Reads 数目&gt;8 ；</div>
            <div>3）支持突变位点的Reads 数目&gt;2；</div>
            <div>4）SNP位点的p-value &lt;0.01。</div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>InDel</span>
          </div>
          <div className="introduce-content">
            <div>
              InDel（Insertion-Deletion）指相对于参考基因组，样本中发生的小片段的插入或者缺失，该插入缺失可能含有一个或多个碱基。InDel
              可作为一种基因标记用于研究系统进化或物种鉴定。InDel可能造成移码突变，导致
              mRNA 翻译时遇上一个错误的终止密码子。一般 InDel
              不是3的倍数的情况在编码区不常发生，在非编码区相对频繁地发生。除了在高度重复区域附近，InDel
              发生的频率一般会低于 SNP。
            </div>
            <div> Varscan 程序获取 InDel位点，过滤标准为：</div>
            <div>1）InDel位点碱基Q&gt;20；</div>
            <div>2）覆盖该位点的Reads 数目&gt;8；</div>
            <div>3）支持突变位点的Reads 数目&gt;2；</div>
            <div>4）InDel位点的p-value &lt; 0.01。</div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>Annovar注释</span>
          </div>
          <div className="introduce-content">
            <div>
              ANNOVAR是一个软件，可以利用最新的数据来分析遗传变异，给出一个列表，包含：染色体、起始位置、终止为止、参考序列上的核苷酸信息和检测到的核苷酸信息。根据ANNOVAR分析结果对SNP/InDel
              在几种功能元件上的分布进行统计。
            </div>
          </div>
        </div>

        <div className="modal-content">
          <div className="introduce-title">
            <IconFont icon="icon-content" />
            <span>突变类型统计</span>
          </div>
          <div className="introduce-content">
            <div>
              cSNP 是指在编码区出现的SNP，这些SNP
              直接影响到氨基酸密码子。cSNP包括转换和颠换两种。SNP转换：嘧啶变成嘧啶或嘌呤变成嘌呤，即A、G互换，T、C互换。SNP颠换：嘧啶突变成嘌呤或者相反，即A、T互换，A、C互换，G、T互换，G、C互换。对各类转换/颠换的数目分别进行统计；
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default VariantionsIntroduce;
